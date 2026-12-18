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
    '/api/trips': {
      get: {
        tags: ['Trips'],
        summary: 'Lista wycieczek zalogowanego użytkownika',
        responses: {
          200: {
            description:
              'Lista wycieczek (organizowanych i tych, gdzie użytkownik jest uczestnikiem)',
          },
          401: { description: 'Brak autoryzacji' },
        },
      },
      post: {
        tags: ['Trips'],
        summary: 'Utworzenie nowej wycieczki (opcjonalnie na podstawie szablonu)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'name',
                  'destination',
                  'startDate',
                  'endDate',
                  'pricePerPerson',
                  'maxParticipants',
                  'confirmationDeadline',
                  'categoryId',
                ],
                properties: {
                  name: { type: 'string', example: 'Weekend w Krakowie' },
                  destination: { type: 'string', example: 'Kraków' },
                  description: { type: 'string', example: 'Wspólny wyjazd integracyjny' },
                  startDate: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-06-12T08:00:00.000Z',
                  },
                  endDate: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-06-14T20:00:00.000Z',
                  },
                  pricePerPerson: { type: 'number', example: 850 },
                  depositPerPerson: { type: 'number', example: 200 },
                  maxParticipants: { type: 'integer', example: 10 },
                  confirmationDeadline: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-05-30T23:59:59.000Z',
                  },
                  imageUrl: { type: 'string', nullable: true, example: null },
                  categoryId: { type: 'integer', example: 1 },
                  templateId: { type: 'integer', example: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Wycieczka utworzona' },
          400: { description: 'Błąd walidacji danych' },
          404: { description: 'Nie znaleziono szablonu' },
        },
      },
    },
    '/api/trips/{id}': {
      get: {
        tags: ['Trips'],
        summary: 'Szczegóły pojedynczej wycieczki (dni i uczestnicy)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          200: { description: 'Szczegóły wycieczki' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki' },
        },
      },
      patch: {
        tags: ['Trips'],
        summary: 'Aktualizacja danych wycieczki (tylko organizator)',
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
                properties: {
                  name: { type: 'string' },
                  destination: { type: 'string' },
                  description: { type: 'string' },
                  startDate: { type: 'string', format: 'date-time' },
                  endDate: { type: 'string', format: 'date-time' },
                  pricePerPerson: { type: 'number' },
                  depositPerPerson: { type: 'number' },
                  maxParticipants: { type: 'integer' },
                  confirmationDeadline: { type: 'string', format: 'date-time' },
                  imageUrl: { type: 'string', nullable: true },
                  categoryId: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Wycieczka zaktualizowana' },
          400: { description: 'Błąd walidacji danych' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki' },
        },
      },
      delete: {
        tags: ['Trips'],
        summary: 'Usunięcie wycieczki (tylko organizator)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Wycieczka usunięta' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki' },
        },
      },
    },
    '/api/trips/{id}/days': {
      post: {
        tags: ['Trips'],
        summary: 'Dodanie lub aktualizacja dnia harmonogramu (tylko organizator)',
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
                required: ['dayNumber', 'title'],
                properties: {
                  dayNumber: { type: 'integer', example: 1 },
                  date: {
                    type: 'string',
                    format: 'date-time',
                    nullable: true,
                    example: '2026-06-12T00:00:00.000Z',
                  },
                  title: { type: 'string', example: 'Przyjazd i zwiedzanie Starego Miasta' },
                  activities: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['title'],
                      properties: {
                        title: { type: 'string', example: 'Rynek Główny' },
                        location: { type: 'string', example: 'Kraków Centrum' },
                        description: { type: 'string', example: 'Spacer i obiad' },
                        estimatedDurationMinutes: { type: 'integer', example: 120 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Dzień zapisany' },
          400: { description: 'Błąd walidacji danych' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki' },
        },
      },
    },
    '/api/trips/{id}/days/{dayId}': {
      delete: {
        tags: ['Trips'],
        summary: 'Usunięcie dnia harmonogramu (tylko organizator)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'dayId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Dzień usunięty' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki lub dnia' },
        },
      },
    },
    '/api/trips/{id}/participants': {
      post: {
        tags: ['Trips'],
        summary: 'Zaproszenie uczestnika do wycieczki (tylko organizator)',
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
                required: ['userId'],
                properties: {
                  userId: { type: 'integer', example: 2 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Uczestnik zaproszony' },
          400: { description: 'Błąd danych lub osiągnięto limit miejsc' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki' },
          409: { description: 'Użytkownik jest już uczestnikiem' },
        },
      },
    },
    '/api/trips/{id}/participants/{userId}': {
      patch: {
        tags: ['Trips'],
        summary: 'Aktualizacja statusu uczestnictwa',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'userId',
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
                properties: {
                  participationStatus: {
                    type: 'string',
                    enum: ['invited', 'interested', 'confirmed', 'declined', 'cancelled'],
                  },
                  depositStatus: {
                    type: 'string',
                    enum: ['unpaid', 'partial', 'paid'],
                  },
                  depositPaid: { type: 'number', example: 200 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Status uczestnika zaktualizowany' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki lub uczestnika' },
        },
      },
      delete: {
        tags: ['Trips'],
        summary: 'Usunięcie uczestnika z wycieczki',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
          {
            name: 'userId',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Uczestnik usunięty' },
          403: { description: 'Brak uprawnień' },
          404: { description: 'Nie znaleziono wycieczki lub uczestnika' },
        },
      },
    },
  },
};
