# Document Access API

A role-based document access backend built with Node.js, Express, and MongoDB.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and fill in your values
cp .env.example .env

# 3. Make sure MongoDB is running locally, then start
npm start
# or for dev with auto-reload:
npm run dev
```

`.env` variables:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/doc-access
JWT_SECRET=your_super_secret_key_here
```

---

## Auth Endpoints

### Register
```
POST /auth/register
Body: { "name": "Alice", "email": "alice@example.com", "password": "secret123" }
Response: { token, user }
```

### Login
```
POST /auth/login
Body: { "email": "alice@example.com", "password": "secret123" }
Response: { token, user }
```

### Logout
```
POST /auth/logout
Headers: Authorization: Bearer <token>
Response: { message }
(JWT is stateless — client should discard the token)
```

### Get Current User
```
GET /auth/me
Headers: Authorization: Bearer <token>
Response: { user }
```

---

## Workspace Endpoints

All workspace routes require `Authorization: Bearer <token>`

### Create Workspace
```
POST /workspaces
Body: { "name": "My Workspace", "description": "optional" }
Response: { workspace }
Note: Creator is automatically added as owner.
```

### List My Workspaces
```
GET /workspaces
Response: { workspaces: [...] }
```

### Get Workspace Details
```
GET /workspaces/:id
Response: { workspace }  (with populated member info)
```

### Add Member
```
POST /workspaces/:id/members
Body: { "email": "bob@example.com", "role": "editor" }
Roles: owner | editor | viewer
Note: Only owners can add members.
```

### Update Member Role
```
PATCH /workspaces/:id/members/:userId
Body: { "role": "viewer" }
Note: Only owners can change roles.
```

---

## Document Endpoints

All document routes require `Authorization: Bearer <token>`

### List Documents in a Workspace
```
GET /documents?workspaceId=<id>
Response: { documents, role }
Note: User must be a workspace member.
```

### Create Document
```
POST /documents
Body: { "title": "My Doc", "content": "...", "workspaceId": "<id>" }
Response: 201 { document }
Errors:
  403 - Viewers cannot create documents
  403 - Not a workspace member
```

### Log Document View
```
POST /documents/:id/view
Response: { message, activity }
Note: Logs a "viewed" activity entry.
```

### Get Single Document
```
GET /documents/:id
Response: { document }
```

---

## Activity Endpoints

All activity routes require `Authorization: Bearer <token>`

### Get Workspace Activity Feed
```
GET /activities?workspaceId=<id>
Response: { activities: [...] }
Note: Returns last 50 activities, sorted newest first.
       User must be a workspace member.
```

---

## Roles Summary

| Action            | Owner | Editor | Viewer |
|-------------------|-------|--------|--------|
| View documents    | ✅    | ✅     | ✅     |
| Create documents  | ✅    | ✅     | ❌ 403 |
| Log view activity | ✅    | ✅     | ✅     |
| Add members       | ✅    | ❌     | ❌     |
| Change roles      | ✅    | ❌     | ❌     |

---

## Quick Test Flow

```bash
BASE=http://localhost:3000

# 1. Register two users
curl -X POST $BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"pass123"}'

curl -X POST $BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@test.com","password":"pass123"}'

# 2. Login as Alice, save token
TOKEN=$(curl -s -X POST $BASE/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"pass123"}' | jq -r .token)

# 3. Create workspace (Alice becomes owner)
WS=$(curl -s -X POST $BASE/workspaces \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alpha Team"}' | jq -r .workspace._id)

# 4. Add Bob as viewer
curl -X POST $BASE/workspaces/$WS/members \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@test.com","role":"viewer"}'

# 5. Create a document as Alice (owner)
DOC=$(curl -s -X POST $BASE/documents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Project Plan\",\"workspaceId\":\"$WS\"}" | jq -r .document._id)

# 6. Login as Bob, try to create document (should get 403)
BOB_TOKEN=$(curl -s -X POST $BASE/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@test.com","password":"pass123"}' | jq -r .token)

curl -X POST $BASE/documents \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Bob Doc\",\"workspaceId\":\"$WS\"}"
# → 403: Viewers cannot create documents

# 7. Bob views the doc
curl -X POST $BASE/documents/$DOC/view \
  -H "Authorization: Bearer $BOB_TOKEN"

# 8. Check activity feed
curl "$BASE/activities?workspaceId=$WS" \
  -H "Authorization: Bearer $TOKEN"
```
