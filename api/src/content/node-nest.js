// Concept questions for NestJS.

const nest = (q) => ({ type: 'concept', topic: 'node/nestjs', tags: ['node', 'nestjs'], ...q });

const questions = [
  nest({
    id: 'nest-what-is-nestjs',
    difficulty: 'easy',
    title: 'What is NestJS and why do teams use it?',
    prompt: 'What is NestJS, and why would a team choose it over plain Express?',
    shortAnswer: 'An opinionated TypeScript-first Node framework with modules, decorators and dependency injection, inspired by Angular, that runs on Express or Fastify.',
    answer:
      'NestJS is a framework for building server-side Node.js applications. It is written in TypeScript, uses decorators, and gives you a fixed architecture made of modules, controllers and providers with built-in dependency injection. The design is inspired by Angular, so frontend developers feel at home. Under the hood it runs on Express by default, or on Fastify. Teams choose it because it is opinionated: every feature is organised the same way, so large codebases and large teams stay consistent. It also ships with first-class support for validation, configuration, testing, GraphQL, WebSockets, microservices and OpenAPI. The cost is a learning curve, more boilerplate, and a bit of runtime overhead compared with raw Express.',
    example: `// main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
bootstrap();`,
    useCase: 'A company with ten backend developers wants every service to look the same, be easy to test and be easy to onboard into. Nest gives that structure out of the box.',
    followUp: 'What do you lose by choosing Nest over Express? How does Nest relate to Express under the hood?',
    hints: ['Opinionated structure plus dependency injection.', 'Think Angular for the backend.'],
  }),

  nest({
    id: 'nest-modules',
    difficulty: 'easy',
    title: 'Nest modules: imports, controllers, providers, exports',
    prompt: 'What is a module in NestJS and what do the imports, controllers, providers and exports fields do?',
    shortAnswer: 'A module groups related code. controllers handle routes, providers are injectable classes, exports share providers, imports bring in other modules.',
    answer:
      'A module is a class decorated with @Module that groups a feature. The controllers array lists the controllers that handle HTTP routes for this module. The providers array lists classes (services, repositories, factories) that Nest can instantiate and inject, and they are private to the module by default. The exports array lists the providers that other modules are allowed to use. The imports array lists other modules whose exported providers this module needs. Every app has a root module, and feature modules keep code organised and encapsulated. A @Global module makes its exports available everywhere, but it should be used sparingly. Forgetting to export a provider or to import a module is the most common cause of "Nest can\'t resolve dependencies" errors.',
    example: `@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // AuthModule can now inject UsersService
})
export class UsersModule {}

@Module({ imports: [UsersModule], providers: [AuthService] })
export class AuthModule {}`,
    useCase: 'The auth feature needs to look up users. UsersModule exports UsersService and AuthModule imports UsersModule, so the boundary stays explicit.',
    followUp: 'What error do you get if you inject a provider from another module without importing it? What is a dynamic module such as forRoot?',
    hints: ['Providers are private unless exported.', 'Imports bring in exported providers of other modules.'],
  }),

  nest({
    id: 'nest-controllers-decorators',
    difficulty: 'easy',
    title: 'Controllers and route decorators',
    prompt: 'How do controllers work in NestJS? Explain @Controller, @Get, @Post, @Body, @Param and @Query.',
    shortAnswer: 'A controller maps routes to handler methods using decorators, and parameter decorators extract data from the request.',
    answer:
      'A controller is a class marked with @Controller("prefix") that receives incoming requests and returns responses. Each method is bound to an HTTP verb and path with decorators such as @Get, @Post, @Put, @Patch and @Delete. Parameter decorators pull data out of the request: @Param reads route parameters, @Query reads the query string, @Body reads the parsed request body, and @Headers reads headers. Whatever the method returns is serialised as the response, and async methods and promises are supported. You can set the status with @HttpCode and headers with @Header. Controllers should stay thin: they parse input and delegate to a service, and the business logic lives in providers. If you inject @Res you take over the response manually and lose some Nest features, so avoid it unless needed.',
    example: `@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  findAll(@Query('page') page = '1') {
    return this.users.findAll(Number(page));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.users.findOne(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }
}`,
    useCase: 'Expose a users REST resource where each route validates its input and hands the work to UsersService.',
    followUp: 'Why is it discouraged to use @Res in a handler? How do route prefixes and versioning work?',
    hints: ['Controllers route, services do the work.', 'Param decorators can take a pipe like ParseIntPipe.'],
  }),

  nest({
    id: 'nest-providers-injectable',
    difficulty: 'easy',
    title: 'Providers and @Injectable services',
    prompt: 'What is a provider in NestJS and what does @Injectable do?',
    shortAnswer: 'A provider is any class Nest can inject. @Injectable marks a class (usually a service) so the container manages it and its dependencies.',
    answer:
      'A provider is anything that can be injected as a dependency: services, repositories, factories, helpers or plain values. Most providers are classes decorated with @Injectable(), which tells Nest to manage them and to read their constructor parameter types to resolve dependencies. You register them in the providers array of a module. Services hold business logic and are shared by controllers and other services, which keeps controllers thin and makes logic easy to unit test with fakes. Besides classes, you can register providers with useValue, useFactory or useExisting, and use custom tokens with @Inject for things like configuration or third-party clients.',
    example: `@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  async findOne(id: number) {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}

// custom provider
{ provide: 'MAIL_CLIENT', useFactory: () => new MailClient(process.env.MAIL_KEY) }`,
    useCase: 'A UsersService encapsulates user rules and is injected into the controller and into AuthService, then replaced by a mock in unit tests.',
    followUp: 'How do you inject something that is not a class, such as a config object? What is useFactory for?',
    hints: ['Providers are listed in the module providers array.'],
  }),

  nest({
    id: 'nest-dependency-injection-scopes',
    difficulty: 'medium',
    title: 'Dependency injection, the IoC container and provider scopes',
    prompt: 'How does dependency injection work in NestJS, and what are provider scopes?',
    shortAnswer: 'Nest reads constructor types, builds a dependency graph and creates instances in its IoC container. Scopes are DEFAULT (singleton), REQUEST and TRANSIENT.',
    answer:
      'Nest has an Inversion of Control container. At startup it scans modules, reads the constructor parameter types that TypeScript emits as metadata, builds a dependency graph and instantiates providers in the right order, then passes them into constructors. You never call new on a service yourself. This makes code loosely coupled and easy to test, because you can swap a dependency for a mock. Circular dependencies need forwardRef and are usually a design smell. Scopes control lifetime. DEFAULT is a singleton shared by the whole app, and it is the best choice for performance. REQUEST creates a new instance per incoming request and is useful for per-request data such as a tenant, but the scope bubbles up so every consumer also becomes request-scoped, which costs performance. TRANSIENT creates a new instance for each consumer that injects it.',
    example: `@Injectable({ scope: Scope.REQUEST })
export class TenantContext {
  constructor(@Inject(REQUEST) private readonly req: Request) {}
  get tenantId() {
    return this.req.headers['x-tenant-id'];
  }
}

@Injectable({ scope: Scope.TRANSIENT })
export class IdGenerator {}`,
    useCase: 'A multi-tenant API needs the tenant id in many services, so a request-scoped provider holds it, while all stateless services stay singletons.',
    followUp: 'Why can request scope hurt performance? How do you resolve a circular dependency between two services?',
    hints: ['Default scope is singleton.', 'Request scope bubbles up to dependents.'],
  }),

  nest({
    id: 'nest-dto-validation-pipe',
    difficulty: 'medium',
    title: 'DTOs, class-validator, class-transformer and ValidationPipe',
    prompt: 'How do you validate request bodies in NestJS using DTOs, class-validator and ValidationPipe?',
    shortAnswer: 'Define a DTO class with class-validator decorators and enable a global ValidationPipe, which validates and transforms input before the handler runs.',
    answer:
      'A DTO (data transfer object) is a class that describes the shape of incoming data. You decorate its properties with class-validator rules such as @IsString, @IsEmail, @MinLength or @IsOptional. It must be a class, not an interface, because decorators and metadata only exist at runtime for classes. ValidationPipe, registered globally with app.useGlobalPipes, uses class-transformer to turn the plain JSON body into a DTO instance and then runs class-validator. If validation fails, Nest returns a 400 with the error messages. Useful options are whitelist, which strips unknown properties, forbidNonWhitelisted, which rejects them, and transform, which converts payloads and primitive params to the declared types. PartialType, PickType and OmitType from @nestjs/mapped-types (or @nestjs/swagger) help build update DTOs from create DTOs.',
    example: `export class CreateUserDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsOptional() @IsString() name?: string;
}

// main.ts
app.useGlobalPipes(
  new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
);

export class UpdateUserDto extends PartialType(CreateUserDto) {}`,
    useCase: 'Reject bad signup requests with a clear 400 before any service code runs, and strip fields such as isAdmin that the client should not set.',
    followUp: 'Why can a DTO not be an interface? What does whitelist protect you from (mass assignment)?',
    hints: ['DTOs are classes so decorators exist at runtime.', 'whitelist: true removes unknown fields.'],
  }),

  nest({
    id: 'nest-request-lifecycle',
    difficulty: 'hard',
    title: 'Pipes, guards, interceptors, filters and the request lifecycle',
    prompt: 'What are pipes, guards, interceptors and exception filters in NestJS, and in what order do they run for a request?',
    shortAnswer: 'Order: middleware, guards, interceptors (before), pipes, handler, interceptors (after), exception filters on error.',
    answer:
      'The lifecycle is: incoming request, middleware, guards, interceptors (the before part), pipes, the controller handler, interceptors (the after part), and then the response. If anything throws, exception filters catch it. Middleware is Express-style and runs first with no knowledge of the route handler. Guards decide whether a request may proceed, typically for authentication and authorisation, by returning true or false. Interceptors wrap the handler using RxJS and can add logic before and after it, such as logging, caching, response mapping or timeouts. Pipes transform or validate the handler arguments, for example ParseIntPipe or ValidationPipe. Exception filters turn thrown exceptions into responses. Each can be bound globally, per controller or per route, and within one level global runs before controller and controller before route.',
    example: `@UseGuards(JwtAuthGuard)           // 2. guard
@UseInterceptors(LoggingInterceptor) // 3. interceptor (before and after)
@Controller('orders')
export class OrdersController {
  @Post()
  @UsePipes(new ValidationPipe())    // 4. pipe
  create(@Body() dto: CreateOrderDto) { // 5. handler
    return this.orders.create(dto);
  }
}`,
    useCase: 'Use a guard to block anonymous users, a pipe to validate the body, an interceptor to measure latency and a filter to format all errors the same way.',
    followUp: 'Why do guards run before pipes? Where would you put request logging, and where would you put role checks?',
    hints: ['Middleware, guards, interceptors, pipes, handler, interceptors, filters.', 'Guards decide access, pipes transform input.'],
  }),

  nest({
    id: 'nest-middleware',
    difficulty: 'medium',
    title: 'Middleware in NestJS',
    prompt: 'How does middleware work in NestJS, and how is it different from guards and interceptors?',
    shortAnswer: 'Middleware is Express/Fastify-style code that runs before route handling, applied in a module with configure; it does not know which handler will run.',
    answer:
      'Nest middleware is a function or a class implementing NestMiddleware with a use(req, res, next) method. It runs first in the lifecycle, before guards, and has access to the raw request and response objects. You register it in a module by implementing NestModule and calling consumer.apply(Middleware).forRoutes(...), and you can exclude routes. Functional middleware can also be added globally with app.use. Class middleware can inject providers. Unlike guards and interceptors, middleware has no ExecutionContext, so it does not know which controller or handler will run. That makes it a good fit for generic concerns such as request ids, logging, CORS or body parsing, while access control belongs in guards. Remember to call next(), otherwise the request hangs.',
    example: `@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    req['id'] = randomUUID();
    res.setHeader('x-request-id', req['id']);
    next();
  }
}

@Module({})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}`,
    useCase: 'Attach a correlation id to every request so logs from all layers can be traced together.',
    followUp: 'Why can middleware not make decisions based on the handler metadata? When would you pick a guard instead?',
    hints: ['Runs before guards.', 'No ExecutionContext in middleware.'],
  }),

  nest({
    id: 'nest-auth-jwt-passport-roles',
    difficulty: 'hard',
    title: 'Authentication with JWT, Passport, AuthGuard and a roles guard',
    prompt: 'How do you implement JWT authentication and role-based authorisation in NestJS?',
    shortAnswer: 'Sign tokens with @nestjs/jwt, verify them with a Passport JWT strategy behind an AuthGuard, and check roles in a custom guard that reads decorator metadata.',
    answer:
      'For login, an AuthService validates credentials (compare a password hash with bcrypt or argon2) and uses JwtService.signAsync to issue an access token with a payload such as sub and roles. For protected routes you can use @nestjs/passport with passport-jwt: a JwtStrategy extends PassportStrategy, extracts the bearer token, verifies it with the secret and returns the user object, which Passport attaches as request.user. AuthGuard("jwt") then protects routes. Alternatively you can write your own guard that calls JwtService.verifyAsync. For authorisation, create a @Roles decorator using SetMetadata, and a RolesGuard that uses Reflector to read the required roles from the handler and compares them with request.user.roles. Register guards globally with APP_GUARD or per route with @UseGuards, and keep secrets in configuration with short token expiry plus refresh tokens.',
    example: `export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>('roles', [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required) return true;
    const { user } = ctx.switchToHttp().getRequest();
    return required.some((r) => user?.roles?.includes(r));
  }
}

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
@Delete(':id')
remove(@Param('id') id: string) {}`,
    useCase: 'Only logged-in users can see their orders, and only admins can delete users.',
    followUp: 'Where should the token be stored on the client? How would you add refresh tokens and token revocation?',
    hints: ['JwtService signs, the strategy verifies.', 'Reflector reads metadata set by @Roles.', 'Guards run in the order listed.'],
  }),

  nest({
    id: 'nest-exception-filters',
    difficulty: 'medium',
    title: 'Exception filters and HttpException',
    prompt: 'How does NestJS handle errors? Explain HttpException, built-in exceptions and custom exception filters.',
    shortAnswer: 'Throw HttpException or its subclasses such as NotFoundException and Nest returns the right status; custom filters with @Catch shape the error response.',
    answer:
      'Nest has a built-in exceptions layer. Throwing an HttpException, or a subclass like BadRequestException, UnauthorizedException, ForbiddenException or NotFoundException, produces a JSON response with the matching status code and message. Any unknown error becomes a generic 500. To customise the output you write an exception filter: a class decorated with @Catch(SomeException) that implements ExceptionFilter and its catch(exception, host) method, where you build the response. @Catch() with no argument catches everything. Filters can be bound to a route, a controller or globally with app.useGlobalFilters or APP_FILTER. A common use is a single consistent error shape, including a request id, and logging of unexpected errors without leaking stack traces to clients. Throw domain errors from services and map them in a filter.',
    example: `@Catch(HttpException)
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    res.status(status).json({
      statusCode: status,
      message: exception.message,
      timestamp: new Date().toISOString(),
    });
  }
}

// service
throw new NotFoundException('Order not found');`,
    useCase: 'Return the same error JSON format from every endpoint so frontend code can handle failures in one place.',
    followUp: 'What does a bare @Catch() do? How would you map a database unique-constraint error to a 409?',
    hints: ['Unknown errors become 500.', 'Filters run when an exception is thrown anywhere in the pipeline.'],
  }),

  nest({
    id: 'nest-config-module',
    difficulty: 'easy',
    title: 'Configuration with @nestjs/config',
    prompt: 'How do you manage configuration and environment variables in NestJS?',
    shortAnswer: 'Use ConfigModule.forRoot to load .env into ConfigService, optionally validate it, and inject ConfigService instead of reading process.env.',
    answer:
      'The @nestjs/config package wraps dotenv. You import ConfigModule.forRoot in the root module, usually with isGlobal: true so ConfigService is available everywhere. It loads .env files and merges them with process.env. You inject ConfigService and call get("KEY"), or use getOrThrow to fail fast when a value is missing. To make configuration safe, validate it at startup using a Joi schema or a validate function (for example with class-validator), so the app refuses to boot with bad settings. You can also use registerAs to create typed namespaced config objects and the load option to include them. Asynchronous setup of other modules uses forRootAsync with inject: [ConfigService]. Never commit .env files, and keep secrets in a secret manager in production.',
    example: `@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
      }),
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({ secret: cfg.getOrThrow('JWT_SECRET') }),
    }),
  ],
})
export class AppModule {}`,
    useCase: 'The app fails at startup with a clear message if DATABASE_URL is missing, instead of crashing later on the first query.',
    followUp: 'Why use ConfigService instead of process.env directly? How do you load different values per environment?',
    hints: ['isGlobal avoids importing ConfigModule everywhere.', 'Validate env vars at boot.'],
  }),

  nest({
    id: 'nest-folder-structure',
    difficulty: 'medium',
    title: 'Recommended folder structure of a Nest app',
    prompt: 'What is a recommended project structure for a NestJS application, and why does each file exist?',
    shortAnswer: 'Bootstrap in main.ts, a root app.module.ts, and one folder per feature holding its module, controller, service, dto and entities.',
    answer:
      'Nest encourages feature-based folders rather than grouping by technical type. main.ts is the entry point that creates the app, applies global pipes, filters and prefixes, and starts listening. app.module.ts is the root module that imports feature modules and global setup such as configuration. Each feature folder is self-contained: the module wires the feature together, the controller handles HTTP, the service holds business logic, dto holds validated input classes, and entities describe database models. A common folder holds reusable guards, decorators, filters, interceptors and pipes, and a config folder holds typed configuration. Spec files sit next to the code they test, and e2e tests live in a test folder. This keeps features independent, easy to find, and easy to extract later into separate modules or services.',
    example: `src/
  main.ts                    # bootstrap, global pipes/filters, listen
  app.module.ts              # root module, imports feature modules
  config/
    configuration.ts         # typed config via registerAs
  common/
    decorators/roles.decorator.ts
    guards/roles.guard.ts
    filters/http-error.filter.ts
    interceptors/logging.interceptor.ts
  auth/
    auth.module.ts
    auth.controller.ts       # login, refresh routes
    auth.service.ts          # credential check, token signing
    jwt.strategy.ts          # passport strategy
    dto/login.dto.ts
  users/
    users.module.ts          # wires the feature, exports service
    users.controller.ts      # HTTP routes
    users.service.ts         # business logic
    users.service.spec.ts    # unit test next to the code
    dto/create-user.dto.ts   # validated input shape
    dto/update-user.dto.ts
    entities/user.entity.ts  # database model
test/
  app.e2e-spec.ts            # end-to-end tests
  jest-e2e.json`,
    useCase: 'A new developer adding an orders feature copies the users folder pattern and only touches one folder plus one import in AppModule.',
    followUp: 'When would you split a feature into its own library in a monorepo? Where do shared guards and decorators belong?',
    hints: ['Group by feature, not by file type.', 'Spec files live next to their source.'],
  }),

  nest({
    id: 'nest-adapters-testing-vs-express',
    difficulty: 'medium',
    title: 'Express vs Fastify adapter, testing, and Nest vs Express vs Fastify',
    prompt: 'What are the Express and Fastify adapters in Nest, how do you test a Nest app, and how does Nest compare with plain Express or Fastify?',
    shortAnswer: 'Nest is a layer over Express (default) or Fastify. Test with @nestjs/testing and supertest. Nest adds structure, plain Express and Fastify are lighter.',
    answer:
      'Nest is platform-agnostic. By default it uses the Express adapter, which has the biggest middleware ecosystem. You can switch to FastifyAdapter from @nestjs/platform-fastify for higher throughput and lower overhead, but Express-only middleware may need Fastify equivalents. Testing uses @nestjs/testing: Test.createTestingModule builds a module for the test, where you override real providers with mocks for unit tests, and for end-to-end tests you create the app and call it with supertest. Compared with raw Express, Nest gives structure, dependency injection, validation, and testability, at the cost of more boilerplate and a learning curve. Plain Express is minimal and flexible but leaves architecture to you. Fastify alone is faster and has schema validation and a plugin system, but it is also unopinionated. Pick Nest for large teams and long-lived services, and Express or Fastify for small services, prototypes or when you need minimal overhead.',
    example: `// Fastify adapter
const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter(),
);
await app.listen(3000, '0.0.0.0');

// unit test with a mock
const moduleRef = await Test.createTestingModule({
  controllers: [UsersController],
  providers: [{ provide: UsersService, useValue: { findOne: jest.fn().mockResolvedValue({ id: 1 }) } }],
}).compile();
const controller = moduleRef.get(UsersController);

// e2e
const app = moduleRef.createNestApplication();
await app.init();
await request(app.getHttpServer()).get('/users/1').expect(200);`,
    useCase: 'Use Nest with Fastify for a large API that also needs good throughput, and test services in isolation by overriding their dependencies.',
    followUp: 'What breaks when you move from the Express adapter to Fastify? When would you choose plain Fastify instead of Nest?',
    hints: ['Adapters swap the HTTP layer only.', 'overrideProvider replaces a dependency in tests.'],
  }),
];

module.exports = { questions };
