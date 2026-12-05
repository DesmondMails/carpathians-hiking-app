import { Module } from '@nestjs/common';

import { RateRoutesService } from './rate-routes.service';
import { RoutesController } from './routes.controller';
import { RoutesService } from './routes.service';
import { SavedRoutesService } from './saved-routes.service';
import { PoiEnrichmentModule } from '../poi-enrichment/poi-enrichment.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  providers: [RoutesService, SavedRoutesService, RateRoutesService],
  exports: [RoutesService, SavedRoutesService, RateRoutesService],
  controllers: [RoutesController],
  imports: [StorageModule, PoiEnrichmentModule],
})
export class RoutesModule {}
