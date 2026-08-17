# Database Decision Guide
# When to create the DB, when to migrate, when to seed. No ambiguity.

---

## When to Create the Initial Schema

**Phase 1 always includes initial schema creation.** If you're starting a project, the database schema is part of the foundation phase, not a later "data" phase.

Initial schema minimum (Phase 1):
```prisma
// Always needed for NextAuth.js
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts Account[]
  sessions Session[]
}

model Account { /* NextAuth */ }
model Session { /* NextAuth */ }
model VerificationToken { /* NextAuth */ }
```

Add domain-specific models when their feature phase begins — not before.

---

## When to Add a New Model

Add a Prisma model when:
- A new feature phase requires it
- The data needs to persist across sessions
- The data has relationships to existing models

Don't create models speculatively. Build the feature, then extract the persistence layer.

---

## Migration Rules

### Development
```bash
# After every schema change
npx prisma migrate dev --name describe-what-changed

# Good migration names:
add-products-table
add-stripe-customer-id-to-users
add-order-status-index
remove-legacy-notes-column

# Bad migration names:
update
fix
changes
migration1
```

### Never Do This
```bash
# NEVER: Reset database in any shared environment
npx prisma migrate reset  # Only OK on your local machine, never staging/prod

# NEVER: Push schema changes without migration in production
npx prisma db push  # Development only, creates no migration file
```

### Production Deployment
```bash
# Always run migrations as part of deployment
npx prisma migrate deploy  # Safe for production — only runs pending migrations
```

---

## When to Seed the Database

Seeding serves two purposes: development data and required initial data.

### Development Seed (always create this)
Create `prisma/seed.ts` in Phase 1. Populate with:
- 2-3 test users with known credentials
- Enough sample data to make every UI state visible

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  // Test user (for development login)
  const user = await db.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      emailVerified: new Date(),
    },
  })

  // [FILL-IN: Seed domain data]
  // Add enough records to see pagination, empty states, etc.
  
  console.log('Seeded:', { user })
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())
```

```bash
# Run seed
npx prisma db seed

# package.json
{
  "prisma": {
    "seed": "ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/seed.ts"
  }
}
```

### Required Initial Data (system data)
If the app requires certain records to exist (roles, categories, plans, etc.), create a separate seeding mechanism:

```typescript
// prisma/seed-required.ts — runs in all environments including production
// Example: subscription plans
await db.plan.createMany({
  data: [
    { id: 'free', name: 'Free', priceMonthly: 0, maxProjects: 3 },
    { id: 'pro', name: 'Pro', priceMonthly: 19, maxProjects: 999 },
  ],
  skipDuplicates: true,
})
```

Run this in your deployment pipeline alongside migrations.

---

## Schema Design Rules

### Naming
```prisma
model User { }          ← PascalCase model names (singular)
  id        String      ← camelCase field names
  createdAt DateTime    ← always include timestamps
  updatedAt DateTime
  userId    String      ← foreign keys: [modelName] + [Id]
```

### IDs
```prisma
id String @id @default(cuid())   ← Use cuid2 (not uuid, not autoincrement)
```

### Soft Delete
For user-generated content, prefer soft delete:
```prisma
deletedAt DateTime?   ← null = active, timestamp = deleted

// Then filter all queries:
where: { deletedAt: null }
```

For system data, hard delete is fine.

### Indexes
Add indexes on:
- Foreign keys used in JOIN or WHERE (Prisma does NOT auto-index these)
- Fields used in filter/sort operations
- Unique constraints on business logic fields

```prisma
model Post {
  id       String @id @default(cuid())
  userId   String
  status   String
  
  @@index([userId])         ← Index FK
  @@index([status, userId]) ← Composite index for common filter
}
```

### Relations
```prisma
// Always define both sides of the relation
model User {
  posts Post[]
}

model Post {
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId String
}
```

`onDelete: Cascade` — when parent deleted, children deleted too.
`onDelete: SetNull` — when parent deleted, foreign key set to null.
`onDelete: Restrict` — prevents parent deletion if children exist.

---

## Database Decision by Phase

| Situation | Action |
|-----------|--------|
| Starting the project | Create initial schema + users/auth models in Phase 1 |
| New feature phase starts | Add the models needed for that feature |
| Feature requires new field on existing model | `prisma migrate dev --name add-[field]-to-[model]` |
| Feature requires new model | `prisma migrate dev --name add-[model]-table` |
| Removing a feature | `prisma migrate dev --name remove-[model]-table` — careful in production |
| Performance issue on list query | Add index, create migration |
| Deploying to production | `prisma migrate deploy` (never `reset`, never `db push`) |
| Need test data locally | `npx prisma db seed` |
| Need to reset local DB | `npx prisma migrate reset` (local only) |

---

## Warning Signs

Stop and ask before proceeding if any of these arise:
- A migration would drop a column that has production data
- A schema change requires backfilling existing records
- You're considering running `prisma db push` outside of local dev
- You're adding a `NOT NULL` column to a table with existing rows (needs a default or backfill migration)
- You need to rename a model or field (requires careful multi-step migration)
