import { Global, Module } from '@nestjs/common';
import { ImageController } from './controller';
import { ImageUrl } from './image-url';
import { ImageVariants } from './image-variants.service';
import { FileStorageService } from './service';
import { storageProvider } from './storage.provider';

@Global()
@Module({
  controllers: [ImageController],
  providers: [storageProvider, ImageUrl, ImageVariants],
  exports: [FileStorageService, ImageUrl],
})
export class FileStorageInfrastructureModule {}
