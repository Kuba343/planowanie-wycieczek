export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Planowanie Wycieczek – REST API',
    version: '1.0.0',
    description: 'Dokumentacja API dla aplikacji do planowania wycieczek grupowych',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Serwer lokalny',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Rejestracja nowego użytkownika',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                  username: { type: 'string', example: 'janek_test' },
                  email: { type: 'string', example: 'janek@test.pl' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Użytkownik utworzony' },
          400: { description: 'Błąd walidacji danych' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Logowanie i pobranie tokena JWT',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'janek@test.pl' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Zalogowano pomyślnie (zwraca token)' },
          401: { description: 'Błędny e-mail lub hasło' },
        },
      },
    },
    '/api/templates': {
      get: {
        tags: ['Templates'],
        summary: 'Pobranie listy szablonów oraz kategorii',
        parameters: [
          {
            name: 'categoryId',
            in: 'query',
            required: false,
            schema: { type: 'integer' },
            description: 'Opcjonalne filtrowanie po ID kategorii',
          },
        ],
        responses: {
          200: { description: 'Lista szablonów i kategorii' },
          401: { description: 'Brak autoryzacji' },
        },
      },
    },
    '/api/templates/{id}': {
      get: {
        tags: ['Templates'],
        summary: 'Szczegóły pojedynczego szablonu',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Szczegóły szablonu' },
          404: { description: 'Nie znaleziono szablonu' },
        },
      },
    },
    '/api/friends': {
      get: {
        tags: ['Friends'],
        summary: 'Lista znajomych oraz oczekujących zaproszeń',
        responses: {
          200: { description: 'Obiekt { friends, incomingRequests, outgoingRequests }' },
        },
      },
    },
    '/api/friends/search': {
      get: {
        tags: ['Friends'],
        summary: 'Wyszukiwanie użytkowników po nazwie lub e-mailu',
        parameters: [
          {
            name: 'q',
            in: 'query',
            required: true,
            schema: { type: 'string', example: 'ania' },
          },
        ],
        responses: {
          200: { description: 'Lista znalezionych użytkowników' },
        },
      },
    },
    '/api/friends/requests': {
      post: {
        tags: ['Friends'],
        summary: 'Wysłanie zaproszenia do znajomych',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['receiverId'],
                properties: {
                  receiverId: { type: 'integer', example: 2 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Zaproszenie wysłane' },
          409: { description: 'Zaproszenie już istnieje' },
        },
      },
    },
    '/api/friends/requests/{id}': {
      patch: {
        tags: ['Friends'],
        summary: 'Akceptacja lub odrzucenie zaproszenia',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['action'],
                properties: {
                  action: { type: 'string', enum: ['ACCEPT', 'REJECT'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Status zaktualizowany' },
          404: { description: 'Nie znaleziono zaproszenia' },
        },
      },
    },
    '/api/friends/{friendId}': {
      delete: {
        tags: ['Friends'],
        summary: 'Usunięcie użytkownika ze znajomych',
        parameters: [
          {
            name: 'friendId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Usunięto ze znajomych' },
        },
      },
    },
  },
};