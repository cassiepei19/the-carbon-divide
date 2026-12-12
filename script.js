let combinedData = [];
let emissionsChart;
let trendChart;

Papa.parse("data/combined.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    complete: function(results) {
        combinedData = results.data;
        for (let row of combinedData) {
            row.PerCapita = row.Emissions * 1000000 / row.Population;
        }
        console.log("Combined data:", combinedData);
        console.log("Total records:", combinedData.length);
        createYearOptions();
        createCountryOptions();
        filterData();
        filterTrendData();
    }
});

function createYearOptions() {
    let yearSelect = document.getElementById("yearSelect");

    for (let year = 2024; year >= 2000; year--) {
        let option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        yearSelect.appendChild(option);
    }
}

function createCountryOptions() {
    let countrySelect = document.getElementById("countrySelect");
    let addedCountries = [];

    for (let row of combinedData) {
        if (addedCountries.includes(row.Code)) {
            continue;
        }

        let option = document.createElement("option");

        option.value = row.Code;
        option.textContent = row.Country;

        countrySelect.appendChild(option);
        addedCountries.push(row.Code);
    }

    countrySelect.value = "USA";
}

function filterData() {
    let yearSelect = document.getElementById("yearSelect");
    let selectedYear = Number(yearSelect.value);
    let selectedMetric = document.getElementById("metricSelect").value;
    let selectedRegion = document.getElementById("regionSelect").value;

    let filteredData = combinedData.filter(function(row) {
        return row.Year === selectedYear;
    });

    if (selectedRegion !== "All") {
    filteredData = filteredData.filter(function(row) {
        return row.Region === selectedRegion;
        });
    }

    filteredData.sort(function(a, b) {
        return b[selectedMetric] - a[selectedMetric];
    });

    let top10 = filteredData.slice(0, 10);

    console.log("Selected year:", selectedYear);
    console.table(top10);
    createChart(top10, selectedMetric);
}

document.getElementById("yearSelect").addEventListener("change", filterData);
document.getElementById("metricSelect").addEventListener("change", filterData);
document.getElementById("regionSelect").addEventListener("change", filterData);

function createChart(top10, selectedMetric) {
    let canvas = document.getElementById("emissionsChart");

    let labels = top10.map(function(row) {
        return row.Country;
    });

    let values = top10.map(function(row) {
        return row[selectedMetric];
    });

    let unit;

    if (selectedMetric === "Emissions") {
        unit = "Total CO₂ emissions (Mt)";
    } else {
        unit = "CO₂ emissions per capita (t/person)";
    }

    if (emissionsChart) {
        emissionsChart.destroy();
    }

    emissionsChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: unit,
                data: values,
                backgroundColor: "#3267a8",
                borderRadius: 3
            }]
        }
    });
}

function createCountryOptions() {
    let countrySelect = document.getElementById("countrySelect");
    let addedCountries = [];

    for (let row of combinedData) {
        if (addedCountries.includes(row.Code)) {
            continue;
        }

        let option = document.createElement("option");

        option.value = row.Code;
        option.textContent = row.Country;

        countrySelect.appendChild(option);
        addedCountries.push(row.Code);
    }

    countrySelect.value = "USA";
}

function filterTrendData() {
    let selectedCountry = document.getElementById("countrySelect").value;
    let selectedMetric = document.getElementById("trendMetricSelect").value;

    let trendData = combinedData.filter(function(row) {
        return row.Code === selectedCountry;
    });

    console.table(trendData);
    createTrendChart(trendData, selectedMetric);
}

document.getElementById("countrySelect").addEventListener("change", filterTrendData);
document.getElementById("trendMetricSelect").addEventListener("change", filterTrendData);

function createTrendChart(trendData, selectedMetric) {
    let canvas = document.getElementById("trendChart");

    let labels = trendData.map(function(row) {
        return row.Year;
    });

    let values = trendData.map(function(row) {
        return row[selectedMetric];
    });
    let unit;

    if (selectedMetric === "Emissions") {
        unit = "Total CO₂ emissions (Mt)";
    } else {
        unit = "CO₂ emissions per capita (t/person)";
    }

    if (trendChart) {
        trendChart.destroy();
    }

    trendChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: unit,
                data: values,
                borderColor: "#3267a8",
                backgroundColor: "#3267a8",
                borderWidth: 2,
                pointRadius: 3
            }]
        }
    });
}