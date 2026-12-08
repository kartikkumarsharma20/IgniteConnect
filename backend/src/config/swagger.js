const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'IgniteHub API',
    version: '1.0.0',
    description:
      'Academy community, team collaboration, project management, real-time chat, and mentor review API for IgniteHub.',
  },
  servers: [
    {
      url: 'http://localhost:5000/api',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ BearerAuth: [] }],
  paths: {
    '/health': {
      get: { tags: ['System'], summary: 'Health check', security: [], responses: { 200: { description: 'OK' } } },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['STUDENT', 'MENTOR'] },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'User registered' }, 400: { description: 'Validation error' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login user and return JWT',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: { email: { type: 'string' }, password: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Login successful' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/auth/logout': {
      post: { tags: ['Auth'], summary: 'Logout current token', responses: { 200: { description: 'Logged out' } } },
    },
    '/users/me': {
      get: { tags: ['Users'], summary: 'Get current user profile', responses: { 200: { description: 'Current user' } } },
      put: { tags: ['Users'], summary: 'Update current user profile', responses: { 200: { description: 'Profile updated' } } },
    },
    '/users': {
      get: { tags: ['Users'], summary: 'List users', responses: { 200: { description: 'Users list' } } },
    },
    '/users/{id}': {
      get: { tags: ['Users'], summary: 'Get user profile by ID', responses: { 200: { description: 'User profile' } } },
      put: { tags: ['Users'], summary: 'Update user by ID', responses: { 200: { description: 'Updated' } } },
      delete: { tags: ['Users'], summary: 'Delete user by ID', responses: { 200: { description: 'Deleted' } } },
    },
    '/users/{userId}/follow': {
      post: { tags: ['Followers'], summary: 'Follow user', responses: { 200: { description: 'Followed' } } },
    },
    '/users/{userId}/unfollow': {
      delete: { tags: ['Followers'], summary: 'Unfollow user', responses: { 200: { description: 'Unfollowed' } } },
    },
    '/users/{userId}/followers': {
      get: { tags: ['Followers'], summary: 'List followers', responses: { 200: { description: 'Followers' } } },
    },
    '/users/{userId}/following': {
      get: { tags: ['Followers'], summary: 'List following', responses: { 200: { description: 'Following' } } },
    },
    '/users/{userId}/follow-status': {
      get: { tags: ['Followers'], summary: 'Check follow status', responses: { 200: { description: 'Follow status' } } },
    },
    '/posts': {
      post: { tags: ['Community'], summary: 'Create post', responses: { 201: { description: 'Post created' } } },
      get: { tags: ['Community'], summary: 'Get community feed', responses: { 200: { description: 'Posts list' } } },
    },
    '/posts/{id}': {
      get: { tags: ['Community'], summary: 'Get post by ID', responses: { 200: { description: 'Post details' } } },
      put: { tags: ['Community'], summary: 'Update own post', responses: { 200: { description: 'Post updated' } } },
      delete: { tags: ['Community'], summary: 'Delete own post', responses: { 200: { description: 'Post deleted' } } },
    },
    '/posts/{id}/like': {
      post: { tags: ['Community'], summary: 'Like post', responses: { 200: { description: 'Liked' } } },
      delete: { tags: ['Community'], summary: 'Unlike post', responses: { 200: { description: 'Unliked' } } },
    },
    '/posts/{id}/comments': {
      post: { tags: ['Community'], summary: 'Add comment', responses: { 201: { description: 'Comment added' } } },
      get: { tags: ['Community'], summary: 'Get comments', responses: { 200: { description: 'Comments list' } } },
    },
    '/comments/{id}': {
      delete: { tags: ['Community'], summary: 'Delete comment', responses: { 200: { description: 'Comment deleted' } } },
    },
    '/conversations': {
      post: { tags: ['Chat'], summary: 'Create or get conversation', responses: { 200: { description: 'Conversation' } } },
      get: { tags: ['Chat'], summary: 'Get user conversations', responses: { 200: { description: 'Conversations' } } },
    },
    '/conversations/{id}/messages': {
      get: { tags: ['Chat'], summary: 'Get messages', responses: { 200: { description: 'Messages' } } },
      post: { tags: ['Chat'], summary: 'Send message', responses: { 201: { description: 'Message sent' } } },
    },
    '/messages/{id}': {
      delete: { tags: ['Chat'], summary: 'Delete message', responses: { 200: { description: 'Deleted' } } },
    },
    '/teams': {
      post: { tags: ['Teams'], summary: 'Create team', responses: { 201: { description: 'Team created' } } },
      get: { tags: ['Teams'], summary: 'List teams', responses: { 200: { description: 'Teams list' } } },
    },
    '/teams/{id}': {
      get: { tags: ['Teams'], summary: 'Get team details', responses: { 200: { description: 'Team details' } } },
      put: { tags: ['Teams'], summary: 'Update team', responses: { 200: { description: 'Updated' } } },
      delete: { tags: ['Teams'], summary: 'Delete team', responses: { 200: { description: 'Deleted' } } },
    },
    '/teams/{id}/invite': {
      post: { tags: ['Teams'], summary: 'Invite user to team', responses: { 201: { description: 'Invited' } } },
    },
    '/teams/{id}/join-request': {
      post: { tags: ['Teams'], summary: 'Request to join team', responses: { 201: { description: 'Requested' } } },
    },
    '/teams/{id}/accept-member': {
      post: { tags: ['Teams'], summary: 'Accept team member / invite', responses: { 200: { description: 'Accepted' } } },
    },
    '/teams/{id}/members/{userId}': {
      delete: { tags: ['Teams'], summary: 'Remove team member', responses: { 200: { description: 'Removed' } } },
    },
    '/projects': {
      post: { tags: ['Projects'], summary: 'Create project', responses: { 201: { description: 'Project created' } } },
      get: { tags: ['Projects'], summary: 'List projects', responses: { 200: { description: 'Projects list' } } },
    },
    '/projects/{id}': {
      get: { tags: ['Projects'], summary: 'Get project details', responses: { 200: { description: 'Project details' } } },
      put: { tags: ['Projects'], summary: 'Update project', responses: { 200: { description: 'Updated' } } },
      delete: { tags: ['Projects'], summary: 'Delete project', responses: { 200: { description: 'Deleted' } } },
    },
    '/projects/team/{teamId}': {
      get: { tags: ['Projects'], summary: 'Get team projects', responses: { 200: { description: 'Team projects' } } },
    },
    '/projects/{projectId}/tasks': {
      post: { tags: ['Tasks'], summary: 'Create task', responses: { 201: { description: 'Task created' } } },
      get: { tags: ['Tasks'], summary: 'List project tasks', responses: { 200: { description: 'Tasks' } } },
    },
    '/tasks/{id}': {
      get: { tags: ['Tasks'], summary: 'Get task details', responses: { 200: { description: 'Task details' } } },
      put: { tags: ['Tasks'], summary: 'Update task', responses: { 200: { description: 'Updated' } } },
      delete: { tags: ['Tasks'], summary: 'Delete task', responses: { 200: { description: 'Deleted' } } },
    },
    '/tasks/{id}/status': {
      put: { tags: ['Tasks'], summary: 'Update task status', responses: { 200: { description: 'Status updated' } } },
    },
    '/tasks/{id}/assign': {
      put: { tags: ['Tasks'], summary: 'Assign task to member', responses: { 200: { description: 'Task assigned' } } },
    },
    '/projects/{projectId}/files': {
      post: { tags: ['Files'], summary: 'Upload project file', responses: { 201: { description: 'Uploaded' } } },
      get: { tags: ['Files'], summary: 'List project files', responses: { 200: { description: 'Files list' } } },
    },
    '/files/{id}': {
      get: { tags: ['Files'], summary: 'Get file metadata', responses: { 200: { description: 'File' } } },
      delete: { tags: ['Files'], summary: 'Delete file', responses: { 200: { description: 'Deleted' } } },
    },
    '/mentor/projects': {
      get: { tags: ['Reviews'], summary: 'Mentor review queue', responses: { 200: { description: 'Projects queue' } } },
    },
    '/projects/{id}/review': {
      get: { tags: ['Reviews'], summary: 'Get project reviews', responses: { 200: { description: 'Reviews' } } },
      post: { tags: ['Reviews'], summary: 'Submit mentor review', responses: { 201: { description: 'Review submitted' } } },
    },
    '/projects/{id}/status': {
      put: { tags: ['Reviews'], summary: 'Update project status', responses: { 200: { description: 'Status updated' } } },
    },
    '/showcase/projects': {
      get: { tags: ['Showcase'], summary: 'List approved/completed showcase projects', security: [], responses: { 200: { description: 'Showcase projects' } } },
    },
    '/showcase/projects/{id}': {
      get: { tags: ['Showcase'], summary: 'Get showcase project details', security: [], responses: { 200: { description: 'Showcase details' } } },
    },
    '/notifications': {
      get: { tags: ['Notifications'], summary: 'Get user notifications', responses: { 200: { description: 'Notifications' } } },
    },
    '/notifications/{id}/read': {
      put: { tags: ['Notifications'], summary: 'Mark notification read', responses: { 200: { description: 'Marked read' } } },
    },
    '/notifications/read-all': {
      put: { tags: ['Notifications'], summary: 'Mark all notifications read', responses: { 200: { description: 'All marked read' } } },
    },
    '/dashboard/student': {
      get: { tags: ['Dashboard'], summary: 'Student dashboard summary', responses: { 200: { description: 'Summary' } } },
    },
    '/dashboard/mentor': {
      get: { tags: ['Dashboard'], summary: 'Mentor dashboard summary', responses: { 200: { description: 'Summary' } } },
    },
    '/dashboard/admin': {
      get: { tags: ['Dashboard'], summary: 'Admin dashboard summary', responses: { 200: { description: 'Summary' } } },
    },
  },
};

module.exports = swaggerDocument;
