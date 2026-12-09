var prefix = "https://query1.finance.yahoo.com/v8/finance/chart/";
var etfPostfix = "?interval=1d&range=1d";
var fundPostfix = "?interval=1d&range=1d";

function getETF(symbol, extraParam) {
  var url = prefix + symbol + etfPostfix;
  var resp = UrlFetchApp.fetch(url).getContentText();

  return extractValue(resp);
}

async function getFund(symbol, extraParam) {
  if (symbol === 'CASH') {
    return 1;
  }
    
  try {
    var url = prefix + symbol + fundPostfix;
	
	const options = {
    method: 'GET',
    headers: {
			'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
			'Accept': 'application/json',
			'Accept-Encoding': 'gzip, deflate, br, zstd',
			'Accept-Language' : 'en-US,en;q=0.9,es;q=0.8,it;q=0.7,pt;q=0.6'
		}
	};
	
    var response = await fetch(url, options);
	
	if (!response.ok) {
		throw new Error(`Response status: ${response.status}`);
	}

	const result = await response.text();
			
	if (result) {
		var fundValue = extractValue(symbol, result);
		return fundValue;
	} else {
		throw new Error('Request returned empty response!');
	}
  } catch(err) {
    console.log(`Fetch for fund at ${url} failed!`, err);
    throw err;
  }
}

function extractValue(symbol, jsonText) {
	const json = JSON.parse(jsonText);	
	const result = json.chart && json.chart.result && json.chart.result[0];
	const nav = result.meta && result.meta.regularMarketPrice;
	
	if (!nav) {
		throw new Error("NAV for ticker " + symbol + " not found!");
	}
	
	return nav;
}

function isNumeric(n) {
  return !isNaN(parseFloat(n)) && isFinite(n);
}

function getFundMapStatic(symbol, extraParam) {
  const fundData = [["VOO",593.21],["VFWAX",43.65],["VBILX",10.49],["VBTLX",9.7],["VTMSX",96.72],["VTSAX",154.86],["VTI",318.18],["VFIAX",597.75],["VEU",70.39],["FXAIX",224.95],["VIIIX",526.51],["USDINR",0],["TMUS",251.95],["SPX",0],["SP600",0], ["CASH", 1]];

  const fundValMap = new Map();

  for (f of fundData) {
	fundValMap.set(f[0], f[1]);
  }

  return fundValMap;
}

async function getFundMap() {
  const tickers = ['VOO', 'VFWAX', 'VBILX', 'VBTLX', 'VTMSX', 'VTSAX', 'VTI', 'VFIAX', 'VEU', 
    'FXAIX', 'VIIIX', 'USDINR=X', 'TMUS', '^GSPC', '^SP600', 'CASH'];

  const fundValMap = new Map();

  // Fetch fund values
  for(ticker of tickers) {
    const fundVal = await getFund(ticker);
	fundValMap.set(ticker, +fundVal || 0);  
  }
  
  return fundValMap;
}

async function getFundJSON() {
  const fundValMap = await getFundMap();
  const fundArray = Array.from(fundValMap.entries());
  const response = {
	data: fundArray
  }	  
  
  return response;
}

getFundJSON()
 .then(r => {
	console.log(JSON.stringify(r));
 });

