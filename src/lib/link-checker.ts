export interface LinkStatus {
    url: string;
    isReachable: boolean;
    statusCode?: number;
    error?: string;
    isOutOfStock?: boolean;
    currentPrice?: number;
    currency?: string;
}

export async function checkLink(url: string): Promise<LinkStatus> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, {
            method: 'GET',
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5'
            }
        });
        clearTimeout(timeout);

        let isOutOfStock = false;
        let currentPrice: number | undefined;
        let currency = '₹';

        if (response.ok) {
            try {
                const text = await response.text();
                const lower = text.toLowerCase();

                // Enhanced Out of Stock Detection
                const stockKeywords = ['out of stock', 'sold out', 'currently unavailable', 'notify me when available', 'no longer available', '0 in stock'];
                if (stockKeywords.some(kw => lower.includes(kw))) {
                    isOutOfStock = true;
                }

                // Price Detection Strategy
                // Look for patterns like ₹ 1,200.00 or Rs. 500 or just number near specific keywords
                // This is best-effort.

                // Regex for Indian price format: ₹\s?(\d{1,3}(,\d{3})*(\.\d+)?)
                const priceRegex = /([₹$]|Rs\.?)\s?([\d,]+(\.\d{2})?)/gi;
                const matches = text.match(priceRegex);

                if (matches && matches.length > 0) {
                    // Start from the top, usually the main price is early on or near h1/h2 product title, but raw HTML is messy.
                    // We'll pick the first valid matching number that looks like a price (not 0, not huge).
                    for (const match of matches) {
                        const clean = match.replace(/[₹$Rs\s,]/g, '');
                        const val = parseFloat(clean);
                        if (!isNaN(val) && val > 0 && val < 1000000) {
                            currentPrice = val;
                            if (match.includes('$')) currency = '$';
                            break;
                        }
                    }
                }

            } catch (e) {
                // Ignore parsing error
            }
        }

        return {
            url,
            isReachable: response.ok,
            statusCode: response.status,
            isOutOfStock,
            currentPrice,
            currency
        };

    } catch (error: any) {
        return {
            url,
            isReachable: false,
            error: error.message
        };
    }
}
