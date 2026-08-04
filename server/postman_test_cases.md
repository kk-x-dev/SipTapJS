# Manual Verification Plan: Admin-Only User Creation (Postman)

Follow these scenarios in Postman to verify that the `/api/auth/register` endpoint is now successfully protected and behaves as expected according to the business rules.

---

## Prerequisites
1. Ensure your backend server is running (`npm run dev`).
2. You must have one user in your database whose `role` has been set to `"ADMIN"` (using MongoDB Compass or direct database update).
   - Let's call this user **Admin User A** (e.g., `admin@company.com`, password: `Password123`).

---

## Test Scenario 1: Unauthenticated Registration (Should Fail)
* **Goal**: Verify that users cannot register themselves without being logged in.
* **HTTP Method**: `POST`
* **URL**: `http://localhost:5000/api/auth/register` (Adjust port if different)
* **Headers**:
  - `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "email": "unauth-test@company.com",
    "password": "Password123",
    "role": "EMPLOYEE"
  }
  ```
* **Expected Response**:
  - **Status Code**: `401 Unauthorized`
  - **Body**:
    ```json
    {
      "success": false,
      "message": "Not authorized — no token provided"
    }
    ```

---

## Test Scenario 2: Login as Admin to Obtain Token (Should Succeed)
* **Goal**: Log in with your admin credentials to retrieve the JWT access token.
* **HTTP Method**: `POST`
* **URL**: `http://localhost:5000/api/auth/login`
* **Headers**:
  - `Content-Type: application/json`
* **Body (JSON)**:
  ```json
  {
    "email": "admin@company.com",
    "password": "Password123"
  }
  ```
* **Expected Response**:
  - **Status Code**: `200 OK`
  - **Body**: Contains `accessToken` and user object showing `"role": "ADMIN"`.
* **Action**: Copy the `accessToken` value from the response.

---

## Test Scenario 3: Admin Creates an Employee Account (Should Succeed)
* **Goal**: Verify that the Admin can create a new user with the `EMPLOYEE` role, and check if `isProfileComplete` is set to `false`.
* **HTTP Method**: `POST`
* **URL**: `http://localhost:5000/api/auth/register`
* **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <YOUR_ADMIN_ACCESS_TOKEN>` (Paste the token copied in Scenario 2)
* **Body (JSON)**:
  ```json
  {
    "email": "employee1@company.com",
    "password": "Password123",
    "role": "EMPLOYEE"
  }
  ```
* **Expected Response**:
  - **Status Code**: `201 Created`
  - **Body**:
    ```json
    {
      "success": true,
      "message": "Account created successfully",
      "user": {
        "id": "...",
        "email": "employee1@company.com",
        "role": "EMPLOYEE",
        "isProfileComplete": false, 
        "createdAt": "..."
      }
    }
    ```

---

## Test Scenario 5: Non-Admin Attempts User Creation (Should Fail)
* **Goal**: Verify that an Employee or Seller user cannot create new user accounts.
* **Step A (Login as the new Employee)**:
  - **HTTP Method**: `POST`
  - **URL**: `http://localhost:5000/api/auth/login`
  - **Body (JSON)**:
    ```json
    {
      "email": "employee1@company.com",
      "password": "Password123"
    }
    ```
  - **Expected Response**: `200 OK`, copy this employee's `accessToken`.
  
* **Step B (Attempt creation with Employee token)**:
  - **HTTP Method**: `POST`
  - **URL**: `http://localhost:5000/api/auth/register`
  - **Headers**:
    - `Content-Type: application/json`
    - `Authorization: Bearer <EMPLOYEE_ACCESS_TOKEN>`
  - **Body (JSON)**:
    ```json
    {
      "email": "hack-user@company.com",
      "password": "Password123",
      "role": "EMPLOYEE"
    }
    ```
  - **Expected Response**:
    - **Status Code**: `403 Forbidden`
    - **Body**:
      ```json
      {
        "success": false,
        "message": "Forbidden — role 'EMPLOYEE' is not authorized to access this resource"
      }
      ```
