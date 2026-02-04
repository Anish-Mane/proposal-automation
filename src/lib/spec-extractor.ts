import * as cheerio from 'cheerio';

interface SpecPatterns {
    [key: string]: {
        label: string;
        regex: RegExp;
        transform?: (match: string) => string;
    }[];
}

interface Pattern {
    label: string;
    regex: RegExp;
    transform?: (match: string) => string;
}

const COMMON_PATTERNS: Pattern[] = [
    { label: 'Voltage', regex: /(\d+-\d+S)|(\d+S)/i },
    { label: 'Weight', regex: /(\d+(\.\d+)?\s*g)/i },
];

const CATEGORY_PATTERNS: SpecPatterns = {
    'Motors': [
        { label: 'KV', regex: /(\d+)\s*KV/i },
        { label: 'Configuration', regex: /(\d{2,4})\s*motor/i }, // e.g. 2207
        { label: 'Shaft', regex: /(\d+(\.\d+)?mm)\s*shaft/i },
    ],
    'ESC': [
        { label: 'Current', regex: /(\d+)\s*A/i },
        { label: 'BEC', regex: /BEC\s*(\d+(\.\d+)?V)/i },
        { label: 'Firmware', regex: /(BLHeli_?\w+)/i },
    ],
    'FC': [
        { label: 'MCU', regex: /(STM32\w+)/i },
        { label: 'Gyro', regex: /(MPU\d+|ICM\d+|BMI\d+)/i },
        { label: 'UARTs', regex: /(\d+)\s*UARTs/i },
    ],
    'Transmitter/Receiver': [
        { label: 'Protocol', regex: /(ELRS|Crossfire|FrSky|FlySky)/i },
        { label: 'Frequency', regex: /(2\.4GHz|915MHz|868MHz)/i },
    ],
    'Cameras': [
        { label: 'Resolution', regex: /(\d+TVL|\d+MP|\d+p)/i },
        { label: 'Sensor', regex: /(\d+(\/\d+)?")\s*sensor/i },
    ],
    'Batteries': [
        { label: 'Capacity', regex: /(\d+)\s*mAh/i },
        { label: 'Discharge', regex: /(\d+)\s*C/i },
        { label: 'Voltage', regex: /(\d+S)/i },
    ],
    'Propellers': [
        { label: 'Size', regex: /(\d+(\.\d+)?)\s*inch/i },
        { label: 'Pitch', regex: /(\d+(\.\d+)?)\s*pitch/i },
        { label: 'Blades', regex: /(\d+)\s*-?blade/i },
    ],
    'GPS Modules': [
        { label: 'Chip', regex: /(M\d+|M10|M8)/i },
        { label: 'Compass', regex: /(Compass|Magnetometer)/i }, // Just presence
    ]
};

export async function extractSpecs(url: string, category: string): Promise<string | null> {
    try {
        console.log(`Fetching specs for ${url} [${category}]`);
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
                'Sec-Fetch-Dest': 'document',
                'Sec-Fetch-Mode': 'navigate',
                'Sec-Fetch-Site': 'none',
                'Sec-Fetch-User': '?1',
                'Cache-Control': 'max-age=0'
            },
            signal: AbortSignal.timeout(15000) // 15s timeout
        });

        if (!response.ok) {
            console.warn(`Failed to fetch ${url}: ${response.statusText}`);
            return null;
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // Remove scripts and styles to reduce noise
        $('script').remove();
        $('style').remove();

        // Get all text content
        const textToSearch = $('body').text().replace(/\s+/g, ' '); // Collapse whitespace

        const specs: string[] = [];
        const foundLabels = new Set<string>();

        // Get patterns for this category
        const patterns = [
            ...(CATEGORY_PATTERNS[category] || []),
            ...COMMON_PATTERNS
        ];

        for (const pattern of patterns) {
            if (foundLabels.has(pattern.label)) continue; // Skip if already found (priority order)

            const match = textToSearch.match(pattern.regex);
            if (match) {
                const value = pattern.transform ? pattern.transform(match[0]) : match[0].trim();
                // Avoid redundant info (e.g. Current: 45A A)
                specs.push(`${pattern.label}: ${value}`);
                foundLabels.add(pattern.label);
            }
        }

        // If no structured specs found, look for "Specification" table?
        // This is hard to generalize. The current regex text search is a good start.

        if (specs.length === 0) return null;

        return specs.join(', ');
    } catch (error) {
        console.error(`Error extracting specs for ${url}:`, error);
        return null;
    }
}
