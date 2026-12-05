let latestReportData = null;

const downloadReportBtn = document.getElementById("downloadReportBtn");

const API_URL = "http://127.0.0.1:8000/predict";

const form = document.getElementById("predictionForm");
const analyzeButton = document.querySelector(".analyze-btn");

// Collect patient input values
function getPatientData() {
    return {
        age: Number(document.getElementById("age").value),
        sex: Number(document.getElementById("sex").value),
        cp: Number(document.getElementById("cp").value),
        trestbps: Number(document.getElementById("trestbps").value),
        chol: Number(document.getElementById("chol").value),
        fbs: Number(document.getElementById("fbs").value),
        restecg: Number(document.getElementById("restecg").value),
        thalach: Number(document.getElementById("thalach").value),
        exang: Number(document.getElementById("exang").value),
        oldpeak: Number(document.getElementById("oldpeak").value),
        slope: Number(document.getElementById("slope").value),
        ca: Number(document.getElementById("ca").value),
        thal: Number(document.getElementById("thal").value)
    };
}

// Update the existing result card
function displayResult(prediction, probability) {

    const percentage = Number(probability);

    const resultTitle = document.querySelector(".risk-text h2");
    const resultDescription = document.querySelector(".risk-text p");
    const percentageText = document.querySelector(".risk-circle span");
    const riskCircle = document.querySelector(".risk-circle");
    const resultHeading = document.querySelector(".result-left h3");
    const resultSubheading = document.querySelector(".result-left p");

    if (prediction === 1) {
        resultTitle.textContent = "Class 1 Predicted";
        resultDescription.textContent = "Model predicts presence of heart disease";
    } else {
        resultTitle.textContent = "Class 0 Predicted";
        resultDescription.textContent = "Model predicts absence of heart disease";
    }

    percentageText.textContent = `${percentage}%`;

    riskCircle.style.background = `
        conic-gradient(
            #ff1493 ${percentage}%,
            rgba(255, 255, 255, 0.06) ${percentage}%
        )
    `;

    resultHeading.textContent = "Prediction Complete";
    resultSubheading.textContent = "Based on your entered patient data";
}

// Handle form submission
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const patientData = getPatientData();

    const originalButtonText = analyzeButton.innerHTML;

    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(patientData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(
                errorData.detail
                    ? JSON.stringify(errorData.detail)
                    : "Prediction request failed"
            );
        }

        const result = await response.json();

        displayResult(
            result.prediction,
            result.risk_probability
        );
        updatePatientCards(patientData);

        // Save the latest prediction for PDF generation
        latestReportData = {
            patient: { ...patientData },
            prediction: result.prediction,
            risk_probability: result.risk_probability,
            generatedAt: new Date()
        };

// Enable PDF download
downloadReportBtn.disabled = false;

await loadPredictionHistory();
await loadPredictionAnalytics();

        console.log("Prediction Result:", result);

    } catch (error) {

        console.error("Prediction Error:", error);

        alert(
            "Unable to get prediction. Please make sure your FastAPI server is running."
        );

    } finally {

        analyzeButton.disabled = false;
        analyzeButton.innerHTML = originalButtonText;

    }
});


function updatePatientCards(data) {

    document.querySelector(".age-card strong").textContent =
        `${data.age} Years`;

    document.querySelector(".bp-card strong").textContent =
        `${data.trestbps} mmHg`;

    document.querySelector(".cholesterol-card strong").textContent =
        `${data.chol} mg/dL`;

    document.querySelector(".rate-card strong").textContent =
        `${data.thalach} bpm`;
}



// ===============================
// PREDICTION HISTORY
// ===============================

const HISTORY_API_URL = "http://127.0.0.1:8000/history";

const historyTableBody = document.getElementById("historyTableBody");
const refreshHistoryBtn = document.getElementById("refreshHistoryBtn");

async function loadPredictionHistory() {

    refreshHistoryBtn.disabled = true;
    refreshHistoryBtn.textContent = "Loading...";

    try {

        const response = await fetch(HISTORY_API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch prediction history");
        }

        const records = await response.json();

        historyTableBody.innerHTML = "";

        if (records.length === 0) {

            historyTableBody.innerHTML = `
                <tr>
                    <td colspan="7">No prediction records found.</td>
                </tr>
            `;

            return;
        }

        records.slice(0, 5).forEach(record => {

            const predictionText =
                record.prediction === 1 ? "Class 1" : "Class 0";

            const date = new Date(record.created_at).toLocaleString();

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.age}</td>
                <td>${record.trestbps} mmHg</td>
                <td>${record.chol} mg/dL</td>
                <td>${predictionText}</td>
                <td>${record.risk_probability}%</td>
                <td>${date}</td>
            `;

            historyTableBody.appendChild(row);

        });

    } catch (error) {

        console.error("History Error:", error);

        historyTableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load prediction history.</td>
            </tr>
        `;

    } finally {

        refreshHistoryBtn.disabled = false;
        refreshHistoryBtn.textContent = "Refresh";

    }

}

refreshHistoryBtn.addEventListener("click", loadPredictionHistory);


// ===============================
// CLEAR PREDICTION HISTORY
// ===============================

const clearHistoryBtn = document.getElementById("clearHistoryBtn");

clearHistoryBtn.addEventListener("click", async () => {

    // Confirmation before deleting
    const confirmDelete = confirm(
        "Are you sure you want to delete all prediction history? This action cannot be undone."
    );

    if (!confirmDelete) {
        return;
    }

    clearHistoryBtn.disabled = true;
    clearHistoryBtn.innerHTML = "Deleting...";

    try {

        const response = await fetch(HISTORY_API_URL, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete prediction history");
        }

        const result = await response.json();

        alert(`${result.deleted_records} prediction records deleted successfully!`);

        // Refresh history table
        await loadPredictionHistory();

        await loadPredictionAnalytics();

    } catch (error) {

        console.error("Delete History Error:", error);

        alert("Unable to delete prediction history. Please try again.");

    } finally {

        clearHistoryBtn.disabled = false;

        clearHistoryBtn.innerHTML = `
            <i class="fa-solid fa-trash-can"></i>
            Clear History
        `;

    }

});



// =====================================
// DOWNLOAD PREDICTION REPORT
// =====================================

downloadReportBtn.addEventListener("click", function () {

    if (!latestReportData) {
        alert("Please complete a prediction first.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const patient = latestReportData.patient;
    const prediction = latestReportData.prediction;
    const probability = latestReportData.risk_probability;

    // Header
    doc.setFillColor(30, 15, 30);
    doc.rect(0, 0, 210, 42, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(23);
    doc.setFont("helvetica", "bold");
    doc.text("CardioGuard", 15, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("AI-Powered Heart Health Monitor", 15, 29);

    doc.setFontSize(9);
    doc.text("PREDICTION REPORT", 15, 36);

    // Report date
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);

    doc.text(
        `Generated: ${latestReportData.generatedAt.toLocaleString()}`,
        15,
        55
    );

    // Prediction result
    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");
    doc.text("Prediction Result", 15, 72);

    doc.setFontSize(12);

    doc.text(
        `Model Output: ${prediction === 1 ? "Class 1" : "Class 0"}`,
        15,
        84
    );

    doc.text(
        `Class 1 Probability: ${probability}%`,
        15,
        94
    );

    // Patient details
    doc.setFontSize(15);
    doc.text("Patient Details", 15, 115);

    const patientDetails = [
        ["Age", patient.age],
        ["Sex", patient.sex],
        ["Chest Pain Type (cp)", patient.cp],
        ["Blood Pressure", `${patient.trestbps} mmHg`],
        ["Cholesterol", `${patient.chol} mg/dL`],
        ["Fasting Blood Sugar (fbs)", patient.fbs],
        ["Resting ECG", patient.restecg],
        ["Maximum Heart Rate", `${patient.thalach} bpm`],
        ["Exercise Angina (exang)", patient.exang],
        ["Oldpeak", patient.oldpeak],
        ["Slope", patient.slope],
        ["Major Vessels (ca)", patient.ca],
        ["Thal", patient.thal]
    ];

    let y = 130;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    patientDetails.forEach(([label, value]) => {

        doc.text(`${label}:`, 18, y);
        doc.text(String(value), 105, y);

        y += 9;

    });

    // Disclaimer
    doc.setDrawColor(220, 100, 150);
    doc.line(15, 253, 195, 253);

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Important Disclaimer", 15, 263);

    doc.setFont("helvetica", "normal");

    const disclaimer = 
        "This report is generated by an educational machine learning project. " +
        "The prediction is not a medical diagnosis and should not replace " +
        "professional medical advice.";

    const lines = doc.splitTextToSize(disclaimer, 180);

    doc.text(lines, 15, 271);

    // Download PDF
    doc.save("CardioGuard_Prediction_Report.pdf");

});


// =============================
// PREDICTION ANALYTICS
// =============================

let predictionChart = null;

async function loadPredictionAnalytics() {
    try {
        const response = await fetch(HISTORY_API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch analytics data");
        }

        const records = await response.json();

        // Calculate analytics using ALL records
        const total = records.length;

        const classOne = records.filter(
            record => Number(record.prediction) === 1
        ).length;

        const classZero = records.filter(
            record => Number(record.prediction) === 0
        ).length;

        const averageProbability = total > 0
            ? records.reduce(
                (sum, record) => sum + Number(record.risk_probability),
                0
            ) / total
            : 0;

        // Update analytics cards
        document.getElementById("totalPredictions").textContent = total;
        document.getElementById("classOneCount").textContent = classOne;
        document.getElementById("classZeroCount").textContent = classZero;
        document.getElementById("averageProbability").textContent =
            averageProbability.toFixed(2) + "%";

        // Create or update chart
        const chartCanvas = document.getElementById("predictionChart");

        if (predictionChart) {
            predictionChart.data.datasets[0].data = [classOne, classZero];
            predictionChart.update();
        } else {
            predictionChart = new Chart(chartCanvas, {
                type: "doughnut",
                data: {
                    labels: ["Class 1", "Class 0"],
                    datasets: [{
                        data: [classOne, classZero],
                        backgroundColor: ["#ff4f9a", "#6c63ff"],
                        borderColor: "#121219",
                        borderWidth: 4,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "68%",
                    plugins: {
                        legend: {
                            position: "bottom",
                            align: "center",
                            labels: {
                            color: "#d5d0da",
                            padding: 12,
                            boxWidth: 10,
                            boxHeight: 10,
                            usePointStyle: true,
                            font: {
                                size: 10
        }
    }
}
                    }
                }
            });
        }

    } catch (error) {
        console.error("Analytics Error:", error);
    }
}

// Load analytics when the page opens
loadPredictionAnalytics();
