import { Injectable } from '@nestjs/common';
import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { fetchTranscript } from 'youtube-transcript';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { RunnableSequence } from '@langchain/core/runnables';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ConfigService } from '@nestjs/config';
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";
import { th, ur } from 'zod/v4/locales';

@Injectable()
export class SummariseService {
    private readonly llm: ChatGoogleGenerativeAI;
    private readonly prompt: ChatPromptTemplate;
    private readonly parser: StringOutputParser;
    private readonly splitter: RecursiveCharacterTextSplitter;
    private readonly pinecone: PineconeClient;
    private readonly embeddings: GoogleGenerativeAIEmbeddings;
    private readonly pineconeIndexName: string;
    private readonly chatPrompt: ChatPromptTemplate;


    constructor(private readonly configService: ConfigService) {
        this.llm = new ChatGoogleGenerativeAI({
            model: "gemini-2.5-flash",
            apiKey: this.configService.get<string>("GOOGLE_API_KEY"),
        });

        this.prompt = ChatPromptTemplate.fromMessages([
            ["system", "You are a helpful assistant. Your job is to take a YouTube video transcript and provide a detailed, one-shot summary for the user. The summary must be detailed and only contain content that was in the video transcript..."],
            ["human", "This is the transcript of a video \n\n {transcript}"],
        ]);


        this.chatPrompt = ChatPromptTemplate.fromMessages([
            ["system", "You are a helpful assistant you are a advanced rag system your job is to  read users query along with context they are talking of and answer reply note te context is always the transcript of yputube video so answer accordingly to that."],
            ["human", "This is the users query : {query} \n\n\n this is the context {context} "],
        ]);
        



        this.parser = new StringOutputParser();

        this.splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 400,
            chunkOverlap: 50,
        });

        const pineconeApiKey = this.configService.get<string>("PINECONE_API_KEY");
        if (!pineconeApiKey) {
            throw new Error("PINECONE_API_KEY is not defined in the configuration.");
        }
        this.pinecone = new PineconeClient({ apiKey: pineconeApiKey });

        this.embeddings = new GoogleGenerativeAIEmbeddings({
            model: "gemini-embedding-001",
            apiKey: this.configService.get<string>("GOOGLE_API_KEY"),
        });

        this.pineconeIndexName = "my-indx";
    }

    private extractVideoId(url: string): string {
        const match = url.match(/(?:v=|\/embed\/|\/1\/|\/v\/|https:\/\/youtu\.be\/|\/watch\?v=)([^#&?]*)/);
        return (match && match[1].length === 11) ? match[1] : url;
    }

    async summatriseTranscript(url: string) {
        const videoId = this.extractVideoId(url);

        try {
            const transcripts = await fetchTranscript(url);
            const contextTranscript = transcripts.map((elem) => elem.text).join(" ");

            const document = new Document({
                pageContent: contextTranscript,
                metadata: { videoId, url },
            });

            const rawChunks = await this.splitter.splitDocuments([document]);

            // Flatten metadata — strip the nested `loc` object the splitter attaches,
            // since Pinecone rejects nested-object metadata values.
            const chunks = rawChunks.map((d) => d.pageContent);
            const documentIds = chunks.map((_, idx) => `${videoId}_chunk_${idx + 1}`);
            const metadatas = chunks.map((text, idx) => ({
                videoId,
                url,
                chunk: idx + 1,
                text: text.slice(0, 1000), // handy for debugging/inspection in Pinecone console
            }));

            console.log(`Prepared ${chunks.length} chunks for video ${videoId}`);

            // Embed and upsert manually — @langchain/pinecone's addDocuments()
            // is broken against @pinecone-database/pinecone v8's new upsert signature.
            const vectors = await this.embeddings.embedDocuments(chunks);

            const records = chunks.map((_, idx) => ({
                id: documentIds[idx],
                values: vectors[idx],
                metadata: metadatas[idx],
            }));

            const pineconeIndex = this.pinecone.Index(this.pineconeIndexName);
            await pineconeIndex.upsert({ records });

            console.log(`Upserted ${records.length} vectors for ${videoId}`);

            const summariseChain = RunnableSequence.from([this.prompt, this.llm, this.parser]);
            const summary = await summariseChain.invoke({ transcript: contextTranscript });

            return { videoId, summary };
        } catch (error) {
            console.log("error", error);
            throw error;
        }
    }


    async chatWithAI(url:string,query:string){

        const videoId = this.extractVideoId(url);
    
        const pineconeIndex = await this.pinecone.Index(this.pineconeIndexName);
        const query_vector = await this.embeddings.embedQuery(query)

        const results = await pineconeIndex.query({
            vector:query_vector,
            topK:5,
            includeMetadata:true,
            filter:{
                videoId:{$eq:videoId}
            }
        })


        
        const context = results.matches.map((elem)=>elem.metadata?.text).join("");


        const chain = await  RunnableSequence.from([this.chatPrompt,this.llm,this.parser]);

        const result = chain.invoke({query,context})

        return result;

    }

    async *streamSummarise(url: string): AsyncGenerator<string, { videoId: string }, undefined> {
        const videoId = this.extractVideoId(url);

        const transcripts = await fetchTranscript(url);
        const contextTranscript = transcripts.map((elem) => elem.text).join(' ');

        const document = new Document({
            pageContent: contextTranscript,
            metadata: { videoId, url },
        });

        const rawChunks = await this.splitter.splitDocuments([document]);
        const chunks = rawChunks.map((d) => d.pageContent);
        const documentIds = chunks.map((_, idx) => `${videoId}_chunk_${idx + 1}`);
        const metadatas = chunks.map((text, idx) => ({
            videoId,
            url,
            chunk: idx + 1,
            text: text.slice(0, 1000),
        }));

        const vectors = await this.embeddings.embedDocuments(chunks);
        const records = chunks.map((_, idx) => ({
            id: documentIds[idx],
            values: vectors[idx],
            metadata: metadatas[idx],
        }));

        const pineconeIndex = this.pinecone.Index(this.pineconeIndexName);
        await pineconeIndex.upsert({ records });

        const summariseChain = RunnableSequence.from([this.prompt, this.llm, this.parser]);
        const stream = await summariseChain.stream({ transcript: contextTranscript });

        for await (const chunk of stream) {
            if (typeof chunk === 'string' && chunk) {
                yield chunk;
            }
        }

        return { videoId };
    }

    async *streamChat(url: string, query: string): AsyncGenerator<string, void, undefined> {
        const videoId = this.extractVideoId(url);
        const pineconeIndex = this.pinecone.Index(this.pineconeIndexName);
        const query_vector = await this.embeddings.embedQuery(query);

        const results = await pineconeIndex.query({
            vector: query_vector,
            topK: 5,
            includeMetadata: true,
            filter: {
                videoId: { $eq: videoId },
            },
        });

        const context = results.matches.map((elem) => elem.metadata?.text).join('');
        const chain = RunnableSequence.from([this.chatPrompt, this.llm, this.parser]);
        const stream = await chain.stream({ query, context });

        for await (const chunk of stream) {
            if (typeof chunk === 'string' && chunk) {
                yield chunk;
            }
        }
    }
}