import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

@Injectable()
export class AiService {
    private bedrockClient: BedrockRuntimeClient;
    private readonly logger = new Logger(AiService.name);

    constructor(private configService: ConfigService) {
        this.bedrockClient = new BedrockRuntimeClient({
            region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
        });
    }

    async generatePortfolioInsights(portfolioSummary: any): Promise<string> {
        const prompt = `
      You are a financial analyst AI. Analyze the following stock portfolio performance and provide actionable insights in plain English.
      Identify winners, losers, and risks (concentration, sector exposure).
      
      Portfolio Data:
      ${JSON.stringify(portfolioSummary, null, 2)}
      
      Output:
    `;

        // Mock response if no credentials or dev mode (handles standard missing creds error gracefully)
        try {
            const input = {
                modelId: "anthropic.claude-3-haiku-20240307-v1:0",
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify({
                    anthropic_version: "bedrock-2023-05-31",
                    max_tokens: 1000,
                    messages: [
                        { role: "user", content: prompt }
                    ]
                }),
            };

            const command = new InvokeModelCommand(input);
            const response = await this.bedrockClient.send(command);

            const responseBody = JSON.parse(new TextDecoder().decode(response.body));
            return responseBody.content[0].text;
        } catch (error) {
            this.logger.error('Failed to invoke Bedrock, returning mock response', error);
            return "Unable to generate live AI insights at the moment (Bedrock error). However, based on general principles, ensure your portfolio is diversified across different sectors and asset classes.";
        }
    }
}
