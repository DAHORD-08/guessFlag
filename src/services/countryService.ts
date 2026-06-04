import type { Flag } from '../types/game';

const REST_COUNTRIES_API = 'https://restcountries.com/v3.1/all?fields=cca2,translations,flags';

const EASY_FLAGS = new Set([
    'FR', 'US', 'GB', 'DE', 'JP', 'CN', 'IT', 'CA', 'BR', 'ES', 
    'RU', 'IN', 'MX', 'KR', 'AU', 'ZA', 'PT', 'BE', 'CH', 'MA',
    'IE', 'NL', 'SE', 'TR', 'UA', 'PL', 'GR', 'AR', 'FI', 'NO', 
    'DK', 'IS', 'AT', 'LUX', 'RO', 'BGR'
]);

const MEDIUM_FLAGS = new Set([
    'HR', 'RS', 'BG', 'SK', 'SI', 'AL', 'EE', 'LV', 'LT', 'HU', 
    'CZ', 'CY', 'MT', 'MC', 'AD', 'SM', 'BY', 'MD', 'GE', 'AM', 'AZ',
    'EC', 'BO', 'PY', 'CR', 'PA', 'GT', 'HN', 'SV', 'NI', 'DO', 
    'HT', 'BS', 'TT', 'BB', 'LC', 'GD', 'AO', 'CD', 'ML', 'GA', 
    'LY', 'SD', 'MZ', 'TZ', 'UG', 'ZM', 'ZW', 'BW', 'NA', 'ET', 
    'SN', 'GN', 'BF', 'TG', 'BJ', 'NE', 'TD', 'SS', 'MR', 'CV', 
    'MU', 'SC', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MN', 'KP', 'BD', 
    'LK', 'NP', 'KH', 'LA', 'MM', 'JO', 'LB', 'SY', 'KW', 'OM', 
    'BH', 'YE', 'FJ', 'PG', 'SB', 'VU', 'WS', 'TO'
]);

export const fetchAllFlags = async (): Promise<Flag[]> => {
    try {
        const response = await fetch(REST_COUNTRIES_API);
        if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
        
        const data = await response.json();
        
        return data.map((country: any) => {
            const code = country.cca2;
            let tier: 'facile' | 'moyen' | 'difficile' = 'difficile';
            if (EASY_FLAGS.has(code)) tier = 'facile';
            else if (MEDIUM_FLAGS.has(code)) tier = 'moyen';

            return {
                code,
                name: country.translations?.fra?.common || country.name?.common, 
                flagUrl: country.flags?.svg,
                difficultyTier: tier
            };
        }).filter((country: Flag) => country.flagUrl && country.name);
        
    } catch (error) {
        console.error("Erreur de récupération Rest Countries:", error);
        throw error;
    }
};