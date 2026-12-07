# CardioGuard – Heart Disease Risk Prediction System

An end-to-end Machine Learning project that predicts the likelihood of heart disease using patient health parameters. Built with Python, Scikit-learn, FastAPI, MySQL, and HTML, CSS, and JavaScript.

## Project Overview

CardioGuard is a web-based heart disease prediction system that uses a trained Machine Learning model to classify patient data into two classes:

- **Class 0:** No heart disease detected by the model.
- **Class 1:** Heart disease detected by the model.

The application also provides prediction history, analytics, model performance metrics, and downloadable PDF reports.

## Features

- Heart disease prediction using Machine Learning.
- Data preprocessing and feature engineering.
- Model training, comparison, and hyperparameter tuning.
- SHAP-based model explainability.
- FastAPI REST API.
- MySQL database integration.
- Prediction history management.
- Prediction analytics dashboard.
- Model performance metrics.
- Downloadable PDF prediction reports.
- Responsive web interface.

## Technologies Used

**Programming:** Python, JavaScript, HTML, CSS

**Machine Learning:** Scikit-learn, Pandas, NumPy, SHAP

**Backend:** FastAPI, Pydantic

**Database:** MySQL, SQLAlchemy, PyMySQL

**Visualization:** Matplotlib, Seaborn, Chart.js

**Other Tools:** Jupyter Notebook, VS Code, Git, GitHub

## Machine Learning Model

Several classification algorithms were evaluated during model development. Logistic Regression was selected and tuned using GridSearchCV.

### Model Explainability

SHAP (SHapley Additive exPlanations) is used to interpret
the model's predictions and understand the contribution
of individual features to heart disease risk predictions.

### Model Performance

| Metric | Score |
|---|---:|
| Accuracy | 85.25% |
| ROC-AUC | 89.39% |
| Precision | 83.33% |
| Recall | 90.91% |
| F1-Score | 86.96% |

**Best Parameters:**
- C = 0.1
- Solver = liblinear


## Model Training and Evaluation

Train and tune the Logistic Regression model:

```bash
python ml/train.py
```

Evaluate the saved model:

```bash
python ml/evaluate_model.py
```

The trained model is saved at:

```text
models/heart_disease_model.pkl
```


## Project Structure

```text
CardioGuard/
│
├── app/
│   ├── main.py
│   ├── schemas.py
│   ├── prediction.py
│   ├── database.py
│   └── models.py
│
├── dataset/
│   └── heart.csv
│
├── notebooks/
│   └── 01_eda.ipynb
│
├── ml/
|   |__init__.py
│   ├── preprocessing.py
│   ├── train.py
│   └── evaluate_model.py
|
├── models/
│   └── heart_disease_model.pkl
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── assets/
│
├── tests/
|    |test_prediction.py
│    └── test_schemas.py
|
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone git clone https://github.com/student-niktaparadkar/CardioGuard.git
cd CardioGuard
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=cardioguard_db
```

### 5. Configure MySQL

Create the database:

```sql
CREATE DATABASE cardioguard_db;
```

The application uses MySQL to store prediction history.

### 6. Run the FastAPI application

```bash
uvicorn app.main:app --reload
```

Open the API documentation:

http://127.0.0.1:8000/docs

### 7. Run the frontend

Open `frontend/index.html` using VS Code Live Server.

## API Endpoints

| Method | Endpoint   | Description                 |
|---     |---         |---                          |
| GET    | `/`        | API status                  |
| POST   | `/predict` | Generate a prediction       |
| GET    | `/history` | Retrieve prediction history |
| DELETE | `/history` | Clear prediction history    |


## Testing

The project includes automated tests using **Pytest** to verify prediction functionality and input validation.

The test suite covers:
- Prediction output validation.
- Valid patient data validation.
- Invalid age validation.
- Invalid chest pain type validation.

Run the tests using:

```bash
python -m pytest -v
```

**Test Results:**
- Total tests: 4
- Passed: 4
- Failed: 0


## Disclaimer

CardioGuard is an educational Machine Learning project developed for learning and demonstration purposes. Its predictions are not a medical diagnosis and must not be used as a substitute for professional medical advice.

## Author

Developed as a Machine Learning and Data Science portfolio project.
