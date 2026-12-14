import {
  EditableRoute,
  MyRatingsStatistic,
  MyRoutesStatistic,
  PresignedUrlResponse,
  RouteDetails,
  RouteListItem,
  RoutePoisResponse,
  RoutesMapResponse,
  RouteRatingSummary,
  SavedRoutesStatistic,
} from '@hiking/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { AuthenticatedUser } from 'src/modules/auth/interfaces';
import type { Route, SavedRoute } from 'src/prisma/generated/client';

import { CompleteRouteImageUploadDto } from './dto/complete-route-image-upload.dto';
import { CreateRouteImagePresignedDto } from './dto/create-route-image-presigned.dto';
import { CreateRouteDto } from './dto/create-route.dto';
import { GetMyRoutesDto } from './dto/get-my-routes.dto';
import { RateRouteDto } from './dto/rate-route.dto';
import { RoutesMapQueryDto } from './dto/routes-map-query.dto';
import { SavedRouteQueryDto } from './dto/saved-route-query.dto';
import { SearchRouteQueryDto } from './dto/search-route-query.dto';
import { SetRouteCoverDto } from './dto/set-route-cover.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { RateRoutesService } from './rate-routes.service';
import { RoutesService } from './routes.service';
import { SavedRoutesService } from './saved-routes.service';

@ApiBearerAuth()
@ApiTags('routes')
@Controller('routes')
export class RoutesController {
  constructor(
    private routesService: RoutesService,
    private savedRoutesService: SavedRoutesService,
    private rateRoutesService: RateRoutesService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Створити або фіналізувати маршрут' })
  @ApiResponse({ status: 201, description: 'Маршрут успішно створений' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async createRoute(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createRouteDto: CreateRouteDto,
  ): Promise<Route> {
    return this.routesService.createRoute(user.id, createRouteDto);
  }

  @Get('saved')
  @ApiOperation({ summary: 'Отримати збережені маршрути користувача' })
  @ApiResponse({
    status: 200,
    description: 'Збережені маршрути успішно отримані',
  })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async getSavedRoutes(
    @Query() savedRoutesQuery: SavedRouteQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RouteListItem[]> {
    return this.savedRoutesService.getSavedRoutes(user.id, savedRoutesQuery);
  }

  @Get('saved/stats')
  @ApiOperation({ summary: 'Отримати статистику збережених маршрутів' })
  @ApiResponse({
    status: 200,
    description: 'Статистика збережених маршрутів успішно отримана',
  })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async getSavedRoutesStat(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SavedRoutesStatistic> {
    return this.savedRoutesService.getSavedRoutesStat(user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Оновити маршрут' })
  @ApiResponse({ status: 200, description: 'Маршрут успішно оновлений' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({
    status: 403,
    description: 'Користувач не має доступу до цього маршруту',
  })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async updateRoute(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Body() updateRouteDto: UpdateRouteDto,
  ): Promise<Route> {
    return this.routesService.updateRoute(routeId, user.id, updateRouteDto);
  }

  @ApiOperation({ summary: 'Оцінити маршрут' })
  @ApiResponse({ status: 200, description: 'Маршрут успішно оцінений' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({
    status: 403,
    description: 'Користувач не має доступу до цього маршруту',
  })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  @Post(':id/rate')
  @HttpCode(HttpStatus.OK)
  async rateRoute(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Body() rateRouteDto: RateRouteDto,
  ): Promise<RouteRatingSummary> {
    return this.rateRoutesService.rateRoute(user.id, routeId, rateRouteDto);
  }

  @Get(':id/edit')
  @ApiOperation({ summary: 'Отримати маршрут для редагування' })
  @ApiResponse({
    status: 200,
    description: 'Маршрут для редагування успішно отриманий',
  })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({
    status: 403,
    description: 'Користувач не має доступу до цього маршруту',
  })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async getEditableRoute(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
  ): Promise<EditableRoute> {
    return this.routesService.getEditableRoute(routeId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати всі маршрути' })
  @ApiResponse({ status: 200, description: 'Всі маршрути успішно отримані' })
  @ApiResponse({
    status: 400,
    description: 'Некоректні параметри пошуку або пагінації',
  })
  async getAllRoutes(
    @CurrentUser() user: AuthenticatedUser,
    @Query()
    searchQuery?: SearchRouteQueryDto,
  ): Promise<RouteListItem[]> {
    return this.routesService.getAllRoutes(user.id, searchQuery);
  }

  @Get('map')
  @ApiOperation({
    summary: 'Отримати лінії маршрутів для мапи',
    description:
      'Ті самі фільтри, що й у списку маршрутів, без пагінації. Опційно обмежує видимою областю (minLng, minLat, maxLng, maxLat). Повертає GeoJSON FeatureCollection зі спрощеними лініями.',
  })
  @ApiResponse({ status: 200, description: 'Лінії маршрутів успішно отримані' })
  @ApiResponse({
    status: 400,
    description: 'Некоректні параметри фільтрів або області мапи',
  })
  async getRoutesMap(
    @Query() routesMapQuery: RoutesMapQueryDto,
  ): Promise<RoutesMapResponse> {
    return this.routesService.getRoutesMap(routesMapQuery);
  }

  @Get('my')
  @ApiOperation({ summary: 'Отримати мої маршрути' })
  @ApiResponse({ status: 200, description: 'Мої маршрути успішно отримані' })
  @ApiResponse({
    status: 400,
    description: 'Некоректні параметри пошуку або пагінації',
  })
  async getMyRoutes(
    @CurrentUser() user: AuthenticatedUser,
    @Query()
    searchQuery?: GetMyRoutesDto,
  ): Promise<RouteListItem[]> {
    return this.routesService.getMyRoutes(user.id, searchQuery);
  }

  @Get('my/stats')
  @ApiOperation({ summary: 'Отримати статистику моїх маршрутів' })
  @ApiResponse({
    status: 200,
    description: 'Статистика моїх маршрутів успішно отримана',
  })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async getMyRoutesStat(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<MyRoutesStatistic> {
    return this.routesService.getMyRoutesStat(user.id);
  }

  @Get('my/rated')
  @ApiOperation({ summary: 'Отримати маршрути, які я оцінив' })
  @ApiResponse({
    status: 200,
    description: 'Оцінені маршрути успішно отримані',
  })
  @ApiResponse({
    status: 400,
    description: 'Некоректні параметри пагінації',
  })
  async getMyRatedRoutes(
    @CurrentUser() user: AuthenticatedUser,
    @Query()
    searchQuery?: GetMyRoutesDto,
  ): Promise<RouteListItem[]> {
    return this.rateRoutesService.getMyRatedRoutes(user.id, searchQuery);
  }

  @Get('my/rated/stats')
  @ApiOperation({ summary: 'Отримати статистику моїх оцінок' })
  @ApiResponse({
    status: 200,
    description: 'Статистика моїх оцінок успішно отримана',
  })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async getMyRatingsStat(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<MyRatingsStatistic> {
    return this.rateRoutesService.getMyRatingsStat(user.id);
  }

  @Get(':id/pois')
  @ApiOperation({ summary: 'Отримати POI маршруту по id' })
  @ApiResponse({ status: 200, description: 'POI маршруту успішно отримані' })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async getRoutePois(@Param('id') routeId: string): Promise<RoutePoisResponse> {
    return this.routesService.getRoutePois(routeId);
  }

  @Get(':id/pois/featured')
  @ApiOperation({ summary: 'Отримати Featured POI маршруту по id' })
  @ApiResponse({
    status: 200,
    description: 'Featured POI маршруту успішно отримані',
  })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async getFeaturedRoutePois(
    @Param('id') routeId: string,
  ): Promise<RoutePoisResponse> {
    return this.routesService.getFeaturedRoutePois(routeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати маршрут по id' })
  @ApiResponse({ status: 200, description: 'Маршрут успішно отриманий' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async getRouteById(
    @Param('id') routeId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<RouteDetails> {
    return this.routesService.getRouteDetails(routeId, user.id);
  }

  @Get(':id/gpx-url')
  @ApiOperation({ summary: 'Отримати URL GPX-файлу' })
  @ApiResponse({ status: 200, description: 'URL GPX-файлу успішно отриманий' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({ status: 404, description: 'Маршрут або GPX-файл не знайдено' })
  async getGpxUrl(@Param('id') routeId: string): Promise<string> {
    return this.routesService.getGpxUrl(routeId);
  }

  @Post(':id/images/presigned')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Створити посилання для завантаження зображення маршруту',
  })
  @ApiResponse({
    status: 200,
    description: 'Посилання для завантаження зображення успішно створено',
  })
  async createRouteImageUploadUrl(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Body() createRouteImagePresignedDto: CreateRouteImagePresignedDto,
  ): Promise<PresignedUrlResponse> {
    return this.routesService.createRouteImagePresignedUrl(
      routeId,
      user.id,
      createRouteImagePresignedDto,
    );
  }

  @Post(':id/images/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Завершити завантаження зображення маршруту' })
  @ApiResponse({ status: 200, description: 'Зображення успішно завантажено' })
  async completeRouteImageUpload(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Body() completeRouteImageUploadDto: CompleteRouteImageUploadDto,
  ): Promise<void> {
    return this.routesService.completeRouteImageUpload(
      routeId,
      user.id,
      completeRouteImageUploadDto,
    );
  }

  @Patch(':id/cover')
  @ApiOperation({ summary: 'Оновити обкладинку маршруту' })
  @ApiResponse({ status: 200, description: 'Обкладинку успішно оновлено' })
  async setRouteCover(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Body() setRouteCoverDto: SetRouteCoverDto,
  ): Promise<void> {
    return this.routesService.setRouteCover(
      routeId,
      setRouteCoverDto.imageId,
      user.id,
    );
  }

  @Post(':id/poi-enrichment')
  @ApiOperation({ summary: 'Запланувати enrichment POI маршруту' })
  @ApiResponse({ status: 200, description: 'Enrichment POI заплановано' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async reEnrichRoutePois(
    @Param('id') routeId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    return this.routesService.reEnrichRoutePois(routeId, user.id);
  }

  @Put(':id/saved')
  @ApiOperation({ summary: 'Зберегти маршрут' })
  @ApiResponse({ status: 200, description: 'Маршрут успішно збережено' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({
    status: 404,
    description: 'Маршрут не знайдено або недоступний',
  })
  async saveRoute(
    @Param('id') routeId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<SavedRoute> {
    return this.savedRoutesService.saveRoute(routeId, user.id);
  }

  @Delete(':id/saved')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити збереження' })
  @ApiResponse({ status: 204, description: 'Збереження успішно видалене' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  async deleteSavedRoute(
    @Param('id') routeId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    return this.savedRoutesService.deleteSaving(routeId, user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити маршрут' })
  @ApiResponse({ status: 204, description: 'Маршрут успішно видалений' })
  @ApiResponse({ status: 401, description: 'Користувач не авторизований' })
  @ApiResponse({
    status: 403,
    description: 'Користувач не має доступу до цього маршруту',
  })
  @ApiResponse({ status: 404, description: 'Маршрут не знайдено' })
  async deleteRoute(
    @Param('id') routeId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    return this.routesService.deleteRoute(routeId, user.id);
  }

  @Delete(':id/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити зображення маршруту' })
  @ApiResponse({ status: 204, description: 'Зображення успішно видалено' })
  async deleteRouteImage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') routeId: string,
    @Param('imageId') imageId: string,
  ): Promise<void> {
    return this.routesService.deleteRouteImage(routeId, imageId, user.id);
  }
}
