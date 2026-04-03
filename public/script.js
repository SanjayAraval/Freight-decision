// ============================================
// TRANSLATIONS
// ============================================

const translations = {
    en: {
        mainTitle: 'Smart Freight Comparison',
        mainSubtitle: 'Find the best shipping option for your cargo',
        originLabel: 'Origin City',
        destinationLabel: 'Destination City',
        weightLabel: 'Weight (kg)',
        priorityLabel: 'Priority',
        priorityCost: '💰 Cheapest',
        prioritySpeed: '⚡ Fastest',
        priorityBalanced: '⚖️ Balanced',
        priorityEco: '🌱 Eco-Friendly',
        compareBtn: 'Compare Options',
        featureAir: 'Air Freight',
        featureSea: 'Sea Freight',
        resultsTitle: 'Shipping Options',
        backBtn: '← Back',
        summaryTitle: 'Top Recommendations',
        sortLabel: 'Sort by:',
        sortScore: 'Best Match',
        sortPrice: 'Price',
        sortTime: 'Transit Time',
        sortReliability: 'Reliability',
        sortCO2: 'CO₂ Emissions',
        thMode: 'Mode',
        thCarrier: 'Carrier',
        thPrice: 'Price',
        thTime: 'Transit Time',
        thReliability: 'Reliability',
        thCO2: 'CO₂ (kg)',
        thScore: 'Score',
        price: 'Price',
        transitTime: 'Transit Time',
        reliability: 'Reliability',
        co2Emissions: 'CO₂ Emissions',
        days: 'days',
        percent: '%',
        loadingText: 'Comparing options...',
        errorOrigin: 'Please enter an origin city',
        errorDestination: 'Please enter a destination city',
        errorWeight: 'Please enter a valid weight',
        errorAPI: 'Failed to fetch shipping options. Please try again.',
        footerText: '© 2026 FreightIQ. Smart Freight Comparison Platform.'
    }
};

// ============================================
// STATE MANAGEMENT
// ============================================

let currentLanguage = 'en';
let currentResults = [];
let currentSortBy = 'score';
let currentViewMode = 'cards';

// ============================================
// UTILITY FUNCTIONS
// ============================================

function t(key) {
    return translations[currentLanguage][key] || key;
}

function showSection(sectionId) {
    document.getElementById('landingSection').style.display = sectionId === 'landing' ? 'block' : 'none';
    document.getElementById('resultsSection').style.display = sectionId === 'results' ? 'block' : 'none';
}

function showLoadingSpinner(show = true) {
    document.getElementById('loadingSpinner').style.display = show ? 'block' : 'none';
}

function showErrorMessage(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function hideErrorMessage() {
    document.getElementById('errorMessage').style.display = 'none';
}

function sortResults(results, sortBy) {
    const sorted = [...results];
    
    switch (sortBy) {
        case 'price':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'time':
            sorted.sort((a, b) => a.transitDays - b.transitDays);
            break;
        case 'reliability':
            sorted.sort((a, b) => b.reliability - a.reliability);
            break;
        case 'co2':
            sorted.sort((a, b) => a.co2 - b.co2);
            break;
        case 'score':
        default:
            sorted.sort((a, b) => b.score - a.score);
    }
    
    return sorted;
}

// ============================================
// CARD RENDERING
// ============================================

function renderCardView() {
    const cardView = document.getElementById('cardView');
    cardView.innerHTML = '';

    const sortedResults = sortResults(currentResults, currentSortBy);

    sortedResults.forEach(result => {
        const card = document.createElement('div');
        card.className = 'result-card';
        
        if (result.tags.includes('Best Match')) {
            card.classList.add('best-match');
        }

        const tagsHTML = result.tags.map(tag => {
            let tagClass = 'tag';
            if (tag.includes('Cheapest')) tagClass += ' cheapest';
            else if (tag.includes('Fastest')) tagClass += ' fastest';
            else if (tag.includes('Eco')) tagClass += ' eco';
            else if (tag.includes('Reliable')) tagClass += ' reliable';
            else if (tag.includes('Best')) tagClass += ' best-match';
            
            return `<span class="${tagClass}">${tag}</span>`;
        }).join('');

        card.innerHTML = `
            <div class="card-header">
                <span class="card-emoji">${result.emoji}</span>
                <div class="card-title">
                    <h3>${result.name}</h3>
                    <p class="card-mode">${result.mode}</p>
                </div>
                <div class="card-score">${(result.score * 100).toFixed(0)}</div>
            </div>

            <div class="card-metrics">
                <div class="metric-item price">
                    <p class="metric-label">💰 ${t('price')}</p>
                    <p class="metric-value">₹${result.price}</p>
                </div>
                <div class="metric-item time">
                    <p class="metric-label">⏱️ ${t('transitTime')}</p>
                    <p class="metric-value">${result.transitDays} ${t('days')}</p>
                </div>
                <div class="metric-item reliability">
                    <p class="metric-label">⭐ ${t('reliability')}</p>
                    <p class="metric-value">${result.reliability}${t('percent')}</p>
                </div>
                <div class="metric-item co2">
                    <p class="metric-label">🌍 CO₂</p>
                    <p class="metric-value">${result.co2} kg</p>
                </div>
            </div>

            <div class="card-tags">
                ${tagsHTML}
            </div>
        `;

        cardView.appendChild(card);
    });
}

// ============================================
// TABLE RENDERING
// ============================================

function renderTableView() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '';

    const sortedResults = sortResults(currentResults, currentSortBy);

    sortedResults.forEach(result => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <span style="font-size: 1.5rem; margin-right: 0.5rem;">${result.emoji}</span>
                ${result.mode}
            </td>
            <td><strong>${result.name}</strong></td>
            <td>₹${result.price}</td>
            <td>${result.transitDays} ${t('days')}</td>
            <td>${result.reliability}%</td>
            <td>${result.co2} kg</td>
            <td><strong>${(result.score * 100).toFixed(0)}</strong></td>
        `;
        tableBody.appendChild(row);
    });
}

// ============================================
// SUMMARY RENDERING
// ============================================

function renderSummary() {
    const summaryGrid = document.getElementById('summaryGrid');
    summaryGrid.innerHTML = '';

    const summary = {
        'Best Match': currentResults[0],
        'Cheapest': currentResults.reduce((min, opt) => opt.price < min.price ? opt : min),
        'Fastest': currentResults.reduce((min, opt) => opt.transitDays < min.transitDays ? opt : min),
        'Eco-Friendly': currentResults.reduce((min, opt) => opt.co2 < min.co2 ? opt : min)
    };

    for (const [label, result] of Object.entries(summary)) {
        const card = document.createElement('div');
        card.className = 'summary-card';
        card.style.cursor = 'pointer';

        card.innerHTML = `
            <h4>${label}</h4>
            <div class="carrier-name">
                ${result.emoji} ${result.name}
            </div>
            <div class="metric">
                <span>Price:</span>
                <span>₹${result.price}</span>
            </div>
            <div class="metric">
                <span>Time:</span>
                <span>${result.transitDays} ${t('days')}</span>
            </div>
            <div class="metric">
                <span>Reliability:</span>
                <span>${result.reliability}%</span>
            </div>
            <div class="metric">
                <span>CO₂:</span>
                <span>${result.co2} kg</span>
            </div>
        `;

        card.addEventListener('click', () => {
            const resultCard = document.querySelectorAll('.result-card');
            const index = currentResults.indexOf(result);
            if (resultCard[index]) {
                resultCard[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
                resultCard[index].style.boxShadow = '0 0 30px rgba(37, 99, 235, 0.5)';
                setTimeout(() => {
                    resultCard[index].style.boxShadow = 'var(--shadow-lg)';
                }, 2000);
            }
        });

        summaryGrid.appendChild(card);
    }
}

// ============================================
// RENDER ALL RESULTS
// ============================================

function renderResults() {
    renderSummary();
    
    if (currentViewMode === 'cards') {
        document.getElementById('cardView').style.display = 'grid';
        document.getElementById('tableView').style.display = 'none';
        renderCardView();
    } else {
        document.getElementById('cardView').style.display = 'none';
        document.getElementById('tableView').style.display = 'block';
        renderTableView();
    }
}

// ============================================
// UPDATE UI TEXT
// ============================================

function updateUIText() {
    document.getElementById('mainTitle').textContent = t('mainTitle');
    document.getElementById('mainSubtitle').textContent = t('mainSubtitle');
    document.getElementById('originLabel').textContent = t('originLabel');
    document.getElementById('destinationLabel').textContent = t('destinationLabel');
    document.getElementById('weightLabel').textContent = t('weightLabel');
    document.getElementById('priorityLabel').textContent = t('priorityLabel');
    document.getElementById('priorityCost').textContent = t('priorityCost');
    document.getElementById('prioritySpeed').textContent = t('prioritySpeed');
    document.getElementById('priorityBalanced').textContent = t('priorityBalanced');
    document.getElementById('priorityEco').textContent = t('priorityEco');
    document.getElementById('compareBtnText').textContent = t('compareBtn');
    document.getElementById('featureAir').textContent = t('featureAir');
    document.getElementById('featureSea').textContent = t('featureSea');
    document.getElementById('resultsTitle').textContent = t('resultsTitle');
    document.getElementById('backBtnText').textContent = t('backBtn');
    document.getElementById('summaryTitle').textContent = t('summaryTitle');
    document.getElementById('sortLabel').textContent = t('sortLabel');
    document.getElementById('sortScore').textContent = t('sortScore');
    document.getElementById('sortPrice').textContent = t('sortPrice');
    document.getElementById('sortTime').textContent = t('sortTime');
    document.getElementById('sortReliability').textContent = t('sortReliability');
    document.getElementById('sortCO2').textContent = t('sortCO2');
    document.getElementById('thMode').textContent = t('thMode');
    document.getElementById('thCarrier').textContent = t('thCarrier');
    document.getElementById('thPrice').textContent = t('thPrice');
    document.getElementById('thTime').textContent = t('thTime');
    document.getElementById('thReliability').textContent = t('thReliability');
    document.getElementById('thCO2').textContent = t('thCO2');
    document.getElementById('thScore').textContent = t('thScore');
    document.getElementById('footerText').textContent = t('footerText');

    if (document.getElementById('resultsSection').style.display !== 'none') {
        renderResults();
    }
}

// ============================================
// LANGUAGE TOGGLE
// ============================================

document.getElementById('languageToggle').addEventListener('click', () => {
    currentLanguage = currentLanguage === 'en' ? 'en' : 'en';
    updateUIText();
});

// ============================================
// SETUP BOOKING BUTTONS
// ============================================

function setupFrequentBookings() {
    const bookingButtons = document.querySelectorAll('.booking-btn');
    
    bookingButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const origin = btn.getAttribute('data-origin');
            const destination = btn.getAttribute('data-destination');
            const weight = btn.getAttribute('data-weight');
            
            document.getElementById('origin').value = origin;
            document.getElementById('destination').value = destination;
            document.getElementById('weight').value = weight;
            document.getElementById('priority').focus();
        });
    });
}

// ============================================
// FORM SUBMISSION
// ============================================

document.getElementById('searchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideErrorMessage();

    const origin = document.getElementById('origin').value.trim();
    const destination = document.getElementById('destination').value.trim();
    const weight = parseFloat(document.getElementById('weight').value);
    const priority = document.getElementById('priority').value;

    if (!origin) {
        showErrorMessage(t('errorOrigin'));
        return;
    }
    if (!destination) {
        showErrorMessage(t('errorDestination'));
        return;
    }
    if (!weight || weight <= 0) {
        showErrorMessage(t('errorWeight'));
        return;
    }

    showLoadingSpinner(true);

    try {
        const response = await fetch('/api/compare', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                origin,
                destination,
                weight,
                priority
            })
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        if (data.error) {
            showErrorMessage(data.error);
        } else {
            currentResults = data.results;
            currentSortBy = 'score';
            currentViewMode = 'cards';
            showSection('results');
            renderResults();
            
            document.getElementById('cardViewBtn').classList.add('active');
            document.getElementById('tableViewBtn').classList.remove('active');
            document.getElementById('sortBy').value = 'score';
        }
    } catch (error) {
        console.error('Error:', error);
        showErrorMessage(t('errorAPI'));
    } finally {
        showLoadingSpinner(false);
    }
});

// ============================================
// BACK BUTTON
// ============================================

document.getElementById('backBtn').addEventListener('click', () => {
    showSection('landing');
    document.getElementById('origin').value = '';
    document.getElementById('destination').value = '';
    document.getElementById('weight').value = '';
    document.getElementById('priority').value = '';
});

// ============================================
// SORT BY CHANGE
// ============================================

document.getElementById('sortBy').addEventListener('change', (e) => {
    currentSortBy = e.target.value;
    renderResults();
});

// ============================================
// VIEW TOGGLE
// ============================================

document.getElementById('cardViewBtn').addEventListener('click', () => {
    currentViewMode = 'cards';
    document.getElementById('cardViewBtn').classList.add('active');
    document.getElementById('tableViewBtn').classList.remove('active');
    document.getElementById('cardView').style.display = 'grid';
    document.getElementById('tableView').style.display = 'none';
    renderCardView();
});

document.getElementById('tableViewBtn').addEventListener('click', () => {
    currentViewMode = 'table';
    document.getElementById('tableViewBtn').classList.add('active');
    document.getElementById('cardViewBtn').classList.remove('active');
    document.getElementById('cardView').style.display = 'none';
    document.getElementById('tableView').style.display = 'block';
    renderTableView();
});

// ============================================
// INITIALIZE
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 FreightIQ initializing...');
    updateUIText();
    setupFrequentBookings();
    showSection('landing');
    console.log('✅ Initialization complete');
});
