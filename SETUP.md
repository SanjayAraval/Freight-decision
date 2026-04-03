# 🚀 FreightIQ Setup Guide

## Prerequisites

- **Node.js**: v14 or higher ([Download](https://nodejs.org/))
- **npm**: Comes with Node.js
- **Git**: For cloning repository
- **Gemini API Key** (optional): [Get key here](https://makersuite.google.com/app/apikeys)

## Installation Steps

### Step 1: Clone Repository
```bash
git clone https://github.com/yourusername/FreightIQ.git
cd FreightIQ
```

### Step 2: Install Dependencies
```bash
npm install
```
*(Currently no external dependencies, but command included for future use)*

### Step 3: Setup Environment Variables (Optional)
Create `.env` file in project root:
```bash
cat > .env << EOF
GEMINI_API_KEY=AIzaSyCpAZzjhex70uRDU0FAkw5XdTf93944ABI
EOF
```

**Note**: If you don't have a Gemini API key, the system will work with fallback pricing calculator.

### Step 4: Start Server
```bash
npm start
```

You should see:
```
✅ Gemini API Key loaded from .env
🚀 FreightIQ Server running at http://localhost:3009
📦 Open your browser and navigate to http://localhost:3009
```

### Step 5: Access Application
Open browser and go to:
```
http://localhost:3009
```

## Troubleshooting

### Issue: Port 3009 already in use
**Solution**: 
```bash
# Edit server.js and change PORT variable
# Or use different port:
# For Windows:
netstat -ano | findstr :3009

# For Mac/Linux:
lsof -i :3009

# Kill process and restart
npm start
```

### Issue: "Cannot find module" error
**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
npm start
```

### Issue: Gemini API giving errors
**Solution**:
1. Verify API key in `.env` file
2. Check if Gemini API is enabled in Google Cloud
3. System will automatically fallback to distance-based pricing

## Project Structure

```
FreightIQ/
├── server.js                    # Main server
├── package.json                 # Project metadata
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── public/
│   ├── index.html              # Main page
│   ├── styles.css              # Styling
│   └── script.js               # Frontend JS
├── README.md                    # Documentation
└── LICENSE                      # MIT License
```

## Running the Application

### Development Mode
```bash
npm start
```

### Accessing Features
1. **Open browser**: http://localhost:3009
2. **Enter shipment details**:
   - Origin (e.g., Mumbai)
   - Destination (e.g., New York)
   - Weight (e.g., 100)
   - Priority (speed/cost/eco)
3. **View results**: 6 carrier options with pricing

## Testing

### Test Route 1: Short Distance
```
Origin: Mumbai
Destination: Pune
Weight: 10kg
Expected: Sea ₹500, Air ₹3,000
```

### Test Route 2: Long Distance
```
Origin: Mumbai
Destination: New York
Weight: 100kg
Expected: Sea ₹271k, Air ₹1.3M
```

### API Test
```bash
curl -X POST http://localhost:3009/api/compare \
  -H "Content-Type: application/json" \
  -d '{"origin":"Mumbai","destination":"Pune","weight":10,"priority":"speed"}'
```

## Debugging

### View Server Logs
Server outputs logs to console:
- `✅` = Success
- `🔵` = API Call
- `🔴` = Error
- `⚠️` = Warning

### Enable Verbose Logging
Edit `server.js` and uncomment console.log statements for more details.

## Performance Tips

- Keep weight/distance reasonable
- Avoid simultaneous 100+ requests
- Clear browser cache if UI doesn't update

## Deployment

### Heroku
```bash
heroku create your-app-name
heroku config:set GEMINI_API_KEY=your_key
git push heroku main
```

### Railway
```bash
railway init
railway variables add GEMINI_API_KEY=your_key
railway up
```

### Local Network Access
```bash
# Access from other devices on network
http://your_ip:3009
```

## Security Notes

- Keep `.env` file in `.gitignore` (never commit API keys)
- Use environment variables for sensitive data
- CORS is enabled for development (restrict in production)

## Next Steps

1. ✅ Server is running
2. ✅ Application is accessible
3. Configure with your Gemini API key
4. Test with various routes
5. Deploy to cloud platform

## Support

For issues:
1. Check README.md
2. Review server console logs
3. Verify all dependencies installed
4. Check firewall settings

---

**Happy Shipping! 🚀**
