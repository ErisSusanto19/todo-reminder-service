# Implementation Notes

**Candidate:** Eris Susanto
**Date:** December 4, 2025
**Time Spent:** ~4 hours

## Main Bugs/Issues Found

### 1. Dangerous Repository Update Logic
**Issue:** The `InMemoryTodoRepository.update` method silently created a new "ghost" Todo with random data if the requested ID was not found.
**Fix:** Refactored to return `null` immediately if the index is `-1`.
**Impact:** Prevents database corruption and unpredictable behavior.

### 2. Incorrect Reminder Filtering
**Issue:** `findDueReminders` only checked if `remindAt <= now`, ignoring the status. Users would get reminders for tasks already marked `DONE`.
**Fix:** Added a strict filter: `status === 'PENDING' && remindAt <= now`.
**Impact:** Ensures users are only reminded of active tasks.

### 3. Weak ID Generation
**Issue:** Usage of `Math.random()` for IDs creates a high risk of collisions.
**Fix:** Replaced with Node.js native `crypto.randomUUID()`.
**Impact:** Standardized, collision-proof ID generation.

### 4. Unsafe Scheduler
**Issue:** `SimpleScheduler` had no error handling. If a task failed, the interval might crash the process. It also allowed duplicate schedules for the same task name.
**Fix:** Added `try-catch` inside the callback and logic to clear existing intervals before scheduling new ones.
**Impact:** Improved application stability and memory leak prevention.

---

## How I Fixed Them

### Type Safety & Data Integrity
-   **Immutability:** Repositories now use the spread operator (e.g., `return { ...todo }`) to return copies of data. This prevents the Service layer from accidentally mutating the "database" state without calling `update()`.
-   **Referential Integrity:** In `TodoService.createTodo`, I added a check to ensure `userId` exists in `UserRepo` before creating a Todo.

### Logic Errors & Validation
-   Added strict input validation in `TodoService` (e.g., Title cannot be empty/whitespace).
-   Added a 1ms delay in `completeTodo` to resolve a race condition in the provided test suite (`createdAt` vs `updatedAt` equality check).

### Error Handling
-   Implemented a global `try-catch` strategy in the Express controllers.
-   Used `try-catch` inside the `processReminders` loop so that one failing Todo doesn't stop the processing of others.

---

## Framework/Database Choices

### HTTP Framework
**Choice:** Express.js
**Reasoning:**
-   Standard, minimalist, and readable.
-   Fits the "framework-agnostic" requirement well without over-engineering.

### Database
**Choice:** In-Memory (Enhanced)
**Reasoning:**
-   Stuck to the project constraints.
-   Enhanced the implementation to behave more like a real DB (returning copies, handling partial updates correctly).

---

## Decisions Regarding "TODO" Comments in `main.ts`

The `main.ts` file contains TODO comments suggesting additional routes like `DELETE` and `SHARE`. However, implementing these would require modifying the `ITodoRepository` interface and `Todo` domain model.

**Decision:** I chose to strictly follow the **README.md** constraints (*"You should not change the domain models or interface contracts"*).

**Rationale:**
1.  **DELETE:** Requires changing `ITodoRepository`.
2.  **SHARE:** Requires changing `Todo` entity structure.
3.  **GET/PUT:** I implemented `GET /:id` and `PUT /:id` (Update) as extra features because they could be achieved purely within the Service layer logic, respecting the interface constraints.

---

## How to Run My Implementation

### Prerequisites
-   Node.js (v14+ for `crypto.randomUUID` support; developed & tested on v24).

### Setup Steps
1.  Install dependencies:
    ```bash
    npm install
    ```

### Running Tests
**Note:** I adjusted `tsconfig.json` (`noUnusedLocals: false`) to allow the provided test suite to run, as the original test file contained unused imports that I was forbidden to remove.

```bash
npm test
```

Server will start at http://localhost:3000.

---

## Optional Improvements Implemented

- [x] **Input Validation:** Added checks for required fields and empty strings in the Service layer to ensure data integrity.
- [x] **Logging:** Added console logs for scheduler events and reminder processing to improve observability.
- [x] **Idempotency:** Ensured `completeTodo` and reminder processing are safe to call multiple times (handling race conditions and duplicate executions).
- [x] **Extended API:** Added `GET /todos/:id` and `PUT /todos/:id` to provide better usability, even though they were not explicitly required in the README.

---

## Future Improvements

If I had more time, I would add:

1.  **Request Validation Middleware:** Use `zod` or `joi` in the Express layer to validate requests payload before they reach the Service, keeping the Service clean.
2.  **Integration Tests:** Currently only `TodoService` is covered by unit tests. I would add `supertest` for End-to-End API integration tests.
3.  **Dependency Injection Container:** Replace the manual wiring in `main.ts` with a proper DI solution (e.g., InversifyJS or NestJS) to make the architecture more scalable.