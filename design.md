# Core Design Document

## User Stories

1. As a visitor, I can register an account so that I can participate in communities.
2. As a registered user, I can log in and receive an authenticated session.
3. As a user, I can create a community with a name, description, and type.
4. As a user, I can browse all communities and search them by name.
5. As a user, I can view a community's details before joining it.
6. As a user, I can join or leave a community.
7. As a community member, I can create posts inside a community.
8. As a community member, I can comment on posts.
9. As a community owner or moderator, I can remove inappropriate posts and comments.
10. As a platform administrator, I can manage users and communities across the platform.

## Roles

### Platform-Level Roles

| Role | Description |
|---|---|
| Admin | Manages users, communities, and platform-wide moderation. |
| User | Registered member who can create communities, post, and comment. |
| Guest | Unauthenticated visitor who can browse public content only. |

### Community-Level Roles

| Role | Description |
|---|---|
| Owner | Created the community; can manage settings, members, and moderators. |
| Moderator | Can moderate posts, comments, and members. |
| Member | Can create posts and comments inside the community. |

## Entities

### User

| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| email | string | Unique |
| username | string | Unique |
| passwordHash | string | Never returned by the API |
| role | `admin` \| `user` | Platform role |
| createdAt | Date | Creation timestamp |

### Community

| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| name | string | Required, searchable |
| description | string | Required |
| type | `public` \| `private` | Visibility |
| ownerId | string | References User |
| createdAt | Date | Creation timestamp |

### Membership

| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| userId | string | References User |
| communityId | string | References Community |
| role | `owner` \| `moderator` \| `member` | Community role |
| joinedAt | Date | Join timestamp |

### Post

| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| communityId | string | References Community |
| authorId | string | References User |
| title | string | Required |
| body | string | Required |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

### Comment

| Field | Type | Notes |
|---|---|---|
| id | string | Primary key |
| postId | string | References Post |
| authorId | string | References User |
| body | string | Required |
| createdAt | Date | Creation timestamp |

## API

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Log in | Public |
| GET | `/api/auth/me` | Get current user | User |
| GET | `/api/users/:id` | Get a user profile | Public |
| PATCH | `/api/users/:id` | Update own profile | User |
| GET | `/api/communities?search=` | List communities, optionally filter by name | Public |
| GET | `/api/communities/:id` | Get one community; 404 if missing | Public |
| POST | `/api/communities` | Create a community | User |
| PATCH | `/api/communities/:id` | Update a community | Owner/Admin |
| DELETE | `/api/communities/:id` | Delete a community | Owner/Admin |
| GET | `/api/communities/:communityId/posts` | List posts in a community | Public/Member |
| POST | `/api/communities/:communityId/posts` | Create a post | Member |
| GET | `/api/posts/:id` | Get one post | Public/Member |
| PATCH | `/api/posts/:id` | Update a post | Author/Moderator |
| DELETE | `/api/posts/:id` | Delete a post | Author/Moderator |
| GET | `/api/posts/:postId/comments` | List comments on a post | Public/Member |
| POST | `/api/posts/:postId/comments` | Add a comment | Member |
| DELETE | `/api/comments/:id` | Delete a comment | Author/Moderator |
| POST | `/api/communities/:communityId/members` | Join a community | User |
| DELETE | `/api/communities/:communityId/members/:userId` | Leave a community | Member |
| GET | `/api/communities/:communityId/members` | List community members | Public/Member |
