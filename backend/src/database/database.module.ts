// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Global, Logger, Module } from '@nestjs/common';
import { DataStore } from './data-store';
import { JsonDataStore } from './json-data-store';
import { MongoDataStore } from './mongo-data-store';

@Global()
@Module({
  providers: [
    {
      provide: DataStore,
      useFactory: async (): Promise<DataStore> => {
        const uri = process.env.MONGODB_URI;
        if (uri) return MongoDataStore.connect(uri, process.env.MONGODB_DB || 'scanlinguo');
        if (process.env.NODE_ENV === 'production') {
          new Logger('Database').warn(
            'Chưa đặt MONGODB_URI: đang dùng file JSON, dữ liệu (kể cả tài khoản) sẽ mất khi server khởi động lại.',
          );
        }
        return new JsonDataStore();
      },
    },
  ],
  exports: [DataStore],
})
export class DatabaseModule {}
