import nigerianlogo from "../assets/nigerianlogo.png";
import ugandalogo from "../assets/ugandalogo.png";

// Essential countries for a swap app (30 countries)
const countries = [
    // Africa - Your core markets
    { name: "Nigeria", code: "NG", dial_code: '+234', flag: nigerianlogo },
    { name: "Uganda", code: "UG", dial_code: "+256", flag: ugandalogo },
    { name: "Ghana", code: "GH", dial_code: '+233', flag: "https://flagcdn.com/gh.svg" },
    { name: "Kenya", code: "KE", dial_code: '+254', flag: "https://flagcdn.com/ke.svg" },
    { name: "South Africa", code: "ZA", dial_code: '+27', flag: "https://flagcdn.com/za.svg" },
    { name: "Rwanda", code: "RW", dial_code: '+250', flag: "https://flagcdn.com/rw.svg" },
    { name: "Tanzania", code: "TZ", dial_code: '+255', flag: "https://flagcdn.com/tz.svg" },
    { name: "Ethiopia", code: "ET", dial_code: '+251', flag: "https://flagcdn.com/et.svg" },
    { name: "Cameroon", code: "CM", dial_code: '+237', flag: "https://flagcdn.com/cm.svg" },
    { name: "Ivory Coast", code: "CI", dial_code: '+225', flag: "https://flagcdn.com/ci.svg" },
    
    // Major World Currencies
    { name: "United States", code: "US", dial_code: '+1', flag: "https://flagcdn.com/us.svg" },
    { name: "Canada", code: "CA", dial_code: '+1', flag: "https://flagcdn.com/ca.svg" },
    { name: "United Kingdom", code: "GB", dial_code: '+44', flag: "https://flagcdn.com/gb.svg" },
    { name: "European Union", code: "EU", dial_code: '+3', flag: "https://flagcdn.com/eu.svg" },
    
    // Europe
    { name: "Germany", code: "DE", dial_code: '+49', flag: "https://flagcdn.com/de.svg" },
    { name: "France", code: "FR", dial_code: '+33', flag: "https://flagcdn.com/fr.svg" },
    { name: "Italy", code: "IT", dial_code: '+39', flag: "https://flagcdn.com/it.svg" },
    { name: "Spain", code: "ES", dial_code: '+34', flag: "https://flagcdn.com/es.svg" },
    { name: "Netherlands", code: "NL", dial_code: '+31', flag: "https://flagcdn.com/nl.svg" },
    
    // Asia & Middle East
    { name: "China", code: "CN", dial_code: '+86', flag: "https://flagcdn.com/cn.svg" },
    { name: "India", code: "IN", dial_code: '+91', flag: "https://flagcdn.com/in.svg" },
    { name: "Japan", code: "JP", dial_code: '+81', flag: "https://flagcdn.com/jp.svg" },
    { name: "United Arab Emirates", code: "AE", dial_code: '+971', flag: "https://flagcdn.com/ae.svg" },
    { name: "Saudi Arabia", code: "SA", dial_code: '+966', flag: "https://flagcdn.com/sa.svg" },
    
    // Other major
    { name: "Australia", code: "AU", dial_code: '+61', flag: "https://flagcdn.com/au.svg" },
    { name: "Brazil", code: "BR", dial_code: '+55', flag: "https://flagcdn.com/br.svg" },
    { name: "Mexico", code: "MX", dial_code: '+52', flag: "https://flagcdn.com/mx.svg" },
    { name: "Turkey", code: "TR", dial_code: '+90', flag: "https://flagcdn.com/tr.svg" },
    { name: "Russia", code: "RU", dial_code: '+7', flag: "https://flagcdn.com/ru.svg" },
];

export default countries;