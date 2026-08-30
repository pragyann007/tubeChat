import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SummariseService } from './summarise.service';

@Controller('summarise')
export class SummariseController {

    constructor(
        private readonly summariseService:SummariseService
    ){}
    @Post("/")
    summarise(@Body() data ){
        console.log('dr',data.url)
        return this.summariseService.summatriseTranscript(data.url)

    }

    @Post("/chat")
    chatReetrive(@Body() data ){
        console.log('dr',data.url)
        return this.summariseService.chatWithAI(data.url,data.query)

    }

    @Post('/stream')
    async summariseStream(@Body() data: { url: string }, @Res() res: Response) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Transfer-Encoding', 'chunked');
        res.setHeader('X-Video-Id', 'pending');

        try {
            const generator = this.summariseService.streamSummarise(data.url);
            let result = await generator.next();

            while (!result.done) {
                res.write(result.value);
                result = await generator.next();
            }

            if (result.value?.videoId) {
                res.setHeader('X-Video-Id', result.value.videoId);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to summarise video';
            res.status(500).write(message);
        } finally {
            res.end();
        }
    }

    @Post('/chat/stream')
    async chatStream(@Body() data: { url: string; query: string }, @Res() res: Response) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Transfer-Encoding', 'chunked');

        try {
            for await (const chunk of this.summariseService.streamChat(data.url, data.query)) {
                res.write(chunk);
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to generate response';
            res.status(500).write(message);
        } finally {
            res.end();
        }
    }
}
