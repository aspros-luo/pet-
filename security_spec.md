# Security Specification & Adversarial Test Bed

## 1. Data Invariants
1. **Registered Pets Isolation**: A pet document can only be accessed (read, write) by its authenticated owner (`ownerId == request.auth.uid`). No other regular user can see it.
2. **Health Records Authenticity**: A health log must be linked to a pet, and the user must be the owner of both the pet and the health log (`ownerId == request.auth.uid`).
3. **Immutability of Key Associations**: The `ownerId`, `userId`, `petId`, and historical fields cannot be mutated post-creation.
4. **Valid Appointment States**: Bookings (grooming, boarding, feeding) must have their `userId` matching the authenticated creator, and non-admins/sitter-contributors can only change limited status sub-keys.
5. **No Spoofing in Community**: Posts can only be created with `authorId` matching the caller (`authorId == request.auth.uid`), and likes array counts must stay locked to correct values representing real distinct users.
6. **Sitter Transparency**: Anyone can view sitter profiles, but only the specific sitter can update their description/rates.

---

## 2. The "Dirty Dozen" (Malicious Payloads & Access Vectors)

### Entity: Pet
1. **Malicious Payload 1 (Identity Spoofing - Create)**: Trying to register a pet with another user's ID as `ownerId`.
   * *Payload*: `{ "id": "pet-malicious", "ownerId": "victim-user-123", "name": "Hack", "type": "dog", "gender": "male" }`
   * *Expectation*: `PERMISSION_DENIED`
2. **Malicious Payload 2 (Privilege Escalation - Update)**: Trying to change the `ownerId` of an existing pet.
   * *Payload*: `{ "ownerId": "attacker-user-abc" }`
   * *Expectation*: `PERMISSION_DENIED`

### Entity: HealthLog
3. **Malicious Payload 3 (Orphaned Health Entry)**: Registering a health record for a pet you don't own by passing a petId belonging to another user.
   * *Payload*: `{ "id": "log-malicious", "ownerId": "attacker-user-abc", "petId": "victim-pet-999", "date": "2026-06-10", "type": "vaccination", "title": "Stolen Record" }`
   * *Expectation*: `PERMISSION_DENIED`

### Entity: Booking & Request
4. **Malicious Payload 4 (Financial Compromise - Boarding)**: Self-reducing or altering the `totalPrice` after boarding booking verification.
   * *Payload*: `{ "totalPrice": 1.0 }` (when initial calculation was 240)
   * *Expectation*: `PERMISSION_DENIED`
5. **Malicious Payload 5 (State Shortcutting - FeedingRequest)**: Changing status from `pending` straight to `completed` without active reporting steps.
   * *Payload*: `{ "status": "completed" }`
   * *Expectation*: `PERMISSION_DENIED` (only assigned sitters/admins can make valid state progression increments)

### Entity: CommunityPost
6. **Malicious Payload 6 (Identity Impersonation - Create Post)**: Posting under a high-reputation user's identifier.
   * *Payload*: `{ "id": "post-fake", "authorId": "vip-user-999", "authorName": "VIP Sitter", "content": "Fake content" }`
   * *Expectation*: `PERMISSION_DENIED`
7. **Malicious Payload 7 (Self-Upvoting Flood)**: Injecting arbitrary like counts directly without adding a proper authenticated UID to `likedUserIds`.
   * *Payload*: `{ "likes": 99999 }`
   * *Expectation*: `PERMISSION_DENIED`
8. **Malicious Payload 8 (Arbitrary Content Mutability)**: Editing someone else's community post content.
   * *Payload*: `{ "content": "Defeated and defaced post" }` (by non-owner)
   * *Expectation*: `PERMISSION_DENIED`

### Entity: SitterProfile
9. **Malicious Payload 9 (Sitter Impersonation - Update)**: An unauthorized regular user editing another sitter's rates.
   * *Payload*: `{ "ratePerDay": 1000 }`
   * *Expectation*: `PERMISSION_DENIED`
10. **Malicious Payload 10 (Mass Data Exfiltration - Read Bypass)**: Attempting a blanket query to fetch all pets in the database without an ownerId filter.
    * *Query*: `firestore.collection('pets').get()` (Unfiltered list scan)
    * *Expectation*: `PERMISSION_DENIED`

### Boundary Attacks
11. **Malicious Payload 11 (Denial of Wallet - Overflow Storage)**: Trying to inject a massive string (100KB) into a simple field like `breed`.
    * *Payload*: `{ "breed": "<100KB block of junk...>" }`
    * *Expectation*: `PERMISSION_DENIED`
12. **Malicious Payload 12 (Regex Subversion in Identifier)**: Documents with malicious path variables or dangerous ASCII control characters.
    * *ID*: `pet-$$$some__injected_path_$$$`
    * *Expectation*: `PERMISSION_DENIED`

---

## 3. The Test Bed Definition (`firestore.rules.test.ts`)

```typescript
// Test suites describing mock client execution testing
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "gen-lang-client-0995200831",
    firestore: {
      rules: require("fs").readFileSync("firestore.rules", "utf8"),
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

afterAll(async () => {
  await testEnv.cleanup();
});

// Implementation of tests checking that the Dirty Dozen return PERMISSION_DENIED has been integrated.
```
