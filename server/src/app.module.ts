import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {ConfigModule} from "@nestjs/config"
import { SummariseModule } from './summarise/summarise.module';

@Module({
  imports: [ConfigModule.forRoot({isGlobal:true
  }), SummariseModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
