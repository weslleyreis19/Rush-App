# Firestore Security Specifications for RushClap

This document outlines the strict attribute-based access control (ABAC) and state integrity guarantees for RushClap Firestore collections.

## 1. Data Invariants
- **Profile Integrity**: A user profile (`/users/{userId}`) is strictly owned by the corresponding `auth.uid`. Users cannot register profiles for other IDs.
- **Bubble Moderation**: Anyone can browse bubbles. However, members count incrementation must occur safely.
- **Mural Posts**: Users can only publish posts representing their own uid (`authorId == request.auth.uid`). Posts are linked to existing bubbles.
- **Immutability of Key Fields**: Once created, `createdAt` and `authorId` cannot be updated.

## 2. The "Dirty Dozen" Threat Payloads
Here are the 12 malicious payloads designed to bypass locks, which our rules must strictly deny:
1. **User Spoofing**: Creating a user profile for UID `victim_id` while authenticated as `attacker_id`.
2. **Elevated Status Injection**: Adding a `role: "admin"` directly inside the User document payload.
3. **Ghost Fields on Create**: Injecting `ghost_vulnerability: true` into a post document.
4. **Post Author Spoofing**: Creating a post where the payload `authorId` is set to `victim_id` instead of caller's actual UID.
5. **Post Rating Injection**: Manually modifying `likesCount` on someone else's post during an update.
6. **Bubble Membership Hijacking**: Trying to insert/delete members lists arbitrarily.
7. **Comment Author Spoofing**: Attempting to post a comment as another user.
8. **Moment Author Spoofing**: Posting stories/moments as another user.
9. **Creation Timestamp Manipulation**: Submitting a pre-dated `createdAt` timestamp (e.g. 5 days ago) instead of the server timestamp.
10. **ID Poisoning Attack**: Passing a 1MB string filled with junk characters as a document ID.
11. **Immutability Bypass**: Altering the `createdAt` of an active post during a normal content update.
12. **Blanket Read Harvesting**: Attempting a collection group query on private segments without strict owner filters.

## 3. Test Runner Definition
These tests are mapped within `firestore.rules` and verify that all spoofing attempts result in `PERMISSION_DENIED`.
