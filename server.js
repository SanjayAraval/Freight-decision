const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const https = require('https');

// Load environment variables from .env file
let GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE';
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/GEMINI_API_KEY=(.+)/);
    if (match && match[1]) {
      GEMINI_API_KEY = match[1].trim();
      console.log('✅ Gemini API Key loaded from .env');
    }
  }
} catch (e) {
  console.warn('⚠️ Could not read .env file');
}

const PORT = 3010;

// ============================================
// GEMINI API INTEGRATION
// ============================================

async function calculatePriceWithGemini(origin, destination, weight, transportMode) {
  return new Promise((resolve) => {
    const modelName = 'gemini-1.5-flash';
    const fullModelPath = `models/${modelName}`;
    
    const prompt = `You are an expert in international shipping logistics. Calculate realistic shipping costs.

SHIPMENT DETAILS:
- From: ${origin}
- To: ${destination}
- Weight: ${weight} kg
- Transport Mode: ${transportMode}

PRICING GUIDELINES:
- AIR FREIGHT: Base ₹10,000 + ₹100/km + ₹200/kg
- SEA FREIGHT: Base ₹3,000 + ₹20/km + ₹50/kg

Estimate distance and return JSON:
{
  "distance_km": <number>,
  "base_fare_inr": <number>,
  "total_cost_inr": <number>,
  "transit_days": <number>,
  "co2_kg": <number>
}`;

    const postData = JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }]
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/${fullModelPath}:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    console.log(`🔵 Gemini API Call: ${origin} → ${destination} | ${transportMode} | ${weight}kg`);

    const geminiReq = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          console.log(`🟢 Gemini Response Status: ${res.statusCode}`);
          const response = JSON.parse(data);
          
          if (response.error) {
            console.error('🔴 Gemini API Error:', JSON.stringify(response.error));
            resolve(null);
            return;
          }
          
          if (response.candidates && response.candidates[0]?.content?.parts?.[0]?.text) {
            const text = response.candidates[0].content.parts[0].text;
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              console.log(`✅ Parsed: ${result.distance_km}km, ₹${result.total_cost_inr}`);
              resolve(result);
              return;
            }
          }
          console.warn('⚠️ Invalid response structure');
          resolve(null);
        } catch (e) {
          console.error('🔴 Parse error:', e.message);
          resolve(null);
        }
      });
    });

    geminiReq.on('error', (err) => {
      console.error('🔴 Gemini Request Error:', err.message);
      resolve(null);
    });

    geminiReq.write(postData);
    geminiReq.end();
  });
}

// Fallback distance-based pricing calculator
function calculatePriceSimple(origin, destination, weight, transportMode) {
  const distances = {
    'mumbai-pune': 150,
    'mumbai-vizag': 680,
    'mumbai-delhi': 1400,
    'mumbai-chicago': 12600,
    'mumbai-newyork': 12900,
    'mumbai-london': 7200,
    'mumbai-tokyo': 6700,
    'mumbai-dubai': 1800,
    'pune-delhi': 1350,
    'delhi-newyork': 12000
  };

  const key1 = `${origin.toLowerCase()}-${destination.toLowerCase()}`;
  const key2 = `${destination.toLowerCase()}-${origin.toLowerCase()}`;
  
  let distance = distances[key1] || distances[key2] || 5000;

  const pricing = {
    'sea': { base: 3000, perKm: 20, perKg: 50, transit: 15, co2: 0.5 },
    'air': { base: 10000, perKm: 100, perKg: 200, transit: 2, co2: 2.5 }
  };

  const mode = transportMode.toLowerCase();
  const rates = pricing[mode] || pricing['sea'];

  const totalCost = rates.base + (distance * rates.perKm) + (weight * rates.perKg);

  console.log(`✅ Distance calc: ${origin} → ${destination} = ${distance}km`);
  console.log(`💰 ${mode} pricing: ₹${totalCost}`);

  return {
    distance_km: distance,
    total_cost_inr: totalCost,
    transit_days: rates.transit,
    co2_kg: Math.round(distance * rates.co2)
  };
}

// ============================================
// HTTP SERVER
// ============================================

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Serve static files from public folder
  if (pathname === '/' || pathname.startsWith('/public/') || /\.(css|js|png|jpg|gif|svg|ico)$/.test(pathname)) {
    let filePath;
    if (pathname === '/') {
      filePath = path.join(__dirname, 'public', 'index.html');
    } else if (pathname.startsWith('/public/')) {
      filePath = path.join(__dirname, 'public', pathname.slice(7));
    } else {
      filePath = path.join(__dirname, 'public', pathname);
    }
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }

      let contentType = 'text/html';
      if (filePath.endsWith('.css')) contentType = 'text/css';
      if (filePath.endsWith('.js')) contentType = 'application/javascript';

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
    return;
  }

  // API: POST /api/compare - Gemini-powered carrier comparison
  if (pathname === '/api/compare' && method === 'POST') {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body);
        console.log('🚀 /api/compare request:', payload);
        
        if (!payload.origin || !payload.destination || !payload.weight) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing required fields' }));
          return;
        }

        console.log('💰 Calculating base sea price...');

        // Try Gemini API first
        let seaPricing = null;
        let usedGemini = false;

        try {
          seaPricing = await calculatePriceWithGemini(
            payload.origin,
            payload.destination,
            payload.weight,
            'sea'
          );
          
          if (seaPricing && seaPricing.total_cost_inr > 0) {
            usedGemini = true;
            console.log(`✅ Gemini Sea Price: ₹${seaPricing.total_cost_inr} (distance: ${seaPricing.distance_km}km)`);
          } else {
            console.warn('⚠️ Gemini returned null, using fallback calculator');
          }
        } catch (error) {
          console.error('❌ Gemini error:', error.message);
        }

        // Fallback to simple calculator if Gemini failed
        if (!seaPricing || !seaPricing.total_cost_inr) {
          seaPricing = calculatePriceSimple(
            payload.origin,
            payload.destination,
            payload.weight,
            'sea'
          );
          console.log(`⚠️ Using fallback pricing: ₹${seaPricing.total_cost_inr}`);
        }

        const seaBasePrice = seaPricing.total_cost_inr || 100000;

        // Air is 20% more expensive than sea
        const airBasePrice = Math.round(seaBasePrice * 1.2);
        console.log(`✅ Air Price (20% premium): ₹${airBasePrice} | Source: ${usedGemini ? 'Gemini' : 'Fallback'}`);

        // Sea companies with 2-3% variation
        const seaCompanies = [
          { name: '🚢 FastSea Logistics', variation: -0.02, transit: 15, reliability: 92, co2: 0.5 },
          { name: '🚢 OceanExpress', variation: 0, transit: 15, reliability: 95, co2: 0.5 },
          { name: '🚢 ShipCo International', variation: 0.03, transit: 15, reliability: 88, co2: 0.5 }
        ];

        // Air companies with 2-3% variation
        const airCompanies = [
          { name: '✈️ AirExpress Premium', variation: -0.03, transit: 2, reliability: 96, co2: 2.5 },
          { name: '✈️ SkyFreight', variation: 0, transit: 2, reliability: 98, co2: 2.5 },
          { name: '✈️ FastAir Logistics', variation: 0.02, transit: 2, reliability: 94, co2: 2.5 }
        ];

        const results = [];

        // Create sea company options
        seaCompanies.forEach(company => {
          const price = Math.round(seaBasePrice * (1 + company.variation));
          results.push({
            name: company.name,
            mode: 'Sea',
            emoji: '🚢',
            price: price,
            transitDays: company.transit,
            reliability: company.reliability,
            co2: Math.round(company.co2 * payload.weight),
            score: 0,
            tags: []
          });
        });

        // Create air company options
        airCompanies.forEach(company => {
          const price = Math.round(airBasePrice * (1 + company.variation));
          results.push({
            name: company.name,
            mode: 'Air',
            emoji: '✈️',
            price: price,
            transitDays: company.transit,
            reliability: company.reliability,
            co2: Math.round(company.co2 * payload.weight),
            score: 0,
            tags: []
          });
        });

        // Sort by price
        results.sort((a, b) => a.price - b.price);

        // Find best options
        const cheapest = results[0];
        const fastest = results.reduce((min, opt) => opt.transitDays < min.transitDays ? opt : min);
        const mostReliable = results.reduce((max, opt) => opt.reliability > max.reliability ? opt : max);
        const ecoFriendly = results.reduce((min, opt) => opt.co2 < min.co2 ? opt : min);

        // Add tags
        cheapest.tags.push('Best Match', 'Cheapest');
        if (fastest !== cheapest) fastest.tags.push('Fastest');
        if (mostReliable !== cheapest && mostReliable !== fastest) mostReliable.tags.push('Reliable');
        if (ecoFriendly !== cheapest) ecoFriendly.tags.push('Eco-Friendly');

        // Calculate scores
        const maxPrice = Math.max(...results.map(x => x.price));
        const maxTransit = Math.max(...results.map(x => x.transitDays));

        results.forEach(r => {
          const priceScore = (maxPrice - r.price) / maxPrice;
          const timeScore = 1 - (r.transitDays / maxTransit);
          const reliabilityScore = r.reliability / 100;
          r.score = (priceScore * 0.4 + timeScore * 0.3 + reliabilityScore * 0.3);
        });

        // Sort by score
        results.sort((a, b) => b.score - a.score);
        
        console.log(`✅ Returning ${results.length} company options`);
        results.forEach(r => {
          console.log(`  ${r.name}: ₹${r.price} | ${r.transitDays}d | ${r.reliability}% | Score: ${r.score.toFixed(2)}`);
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true,
          results: results
        }));
      } catch (error) {
        console.error('🔴 Compare error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal server error: ' + error.message }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 Not Found');
});

server.listen(PORT, () => {
  console.log(`🚀 FreightIQ Server running at http://localhost:${PORT}`);
  console.log(`📦 Open your browser and navigate to http://localhost:${PORT}`);
});
