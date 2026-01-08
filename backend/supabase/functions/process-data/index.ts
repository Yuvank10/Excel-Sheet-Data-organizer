// @ts-ignore: remote Deno std library types may not be available to the local TS server
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are a data extraction expert. Extract and organize the provided data into clean tables.

INSTRUCTIONS:
1. Create column headers that represent different attributes/fields
2. Create one row per record with values for each column
3. Preserve ALL text exactly as provided
4. Use empty string "" only for truly missing values
5. Extract ALL data completely
6. Do not create "Attribute/Value" pair columns - use descriptive column headers instead

Return ONLY valid JSON with headers, rows, explanation, and assumptions.`;

interface InputRequest {
  type?: string;
  content?: string;
  mimeType?: string;
}

interface TextContent {
  type: 'text';
  text: string;
}

interface ImageURLContent {
  type: 'image_url';
  image_url: {
    url: string;
  };
}

type UserContentItem = TextContent | ImageURLContent;

interface AIChoiceMessage {
  message: {
    content?: string;
  };
}

interface AIResponse {
  choices?: AIChoiceMessage[];
  [key: string]: any;
}

interface Result {
  headers: string[];
  rows: string[][];
  explanation?: string;
  assumptions?: string[];
  [key: string]: any;
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, content, mimeType } = (await req.json()) as InputRequest;
    if (!content) {
      return new Response(
        JSON.stringify({ error: 'No content provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const GOOGLE_API_KEY = (globalThis as any).Deno?.env?.get?.('GOOGLE_API_KEY') || (globalThis as any).process?.env?.GOOGLE_API_KEY;
    if (!GOOGLE_API_KEY) {
      console.error('GOOGLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let userContent: UserContentItem[];

    if (type === 'file' && mimeType?.startsWith('image/')) {
      userContent = [
        { type: 'text', text: 'Extract and organize the data from this image into a table.' },
        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${content}` } },
      ];
    } else if (type === 'file' && mimeType === 'application/pdf') {
      userContent = [
        { type: 'text', text: `PDF data (first 1k): ${content.substring(0, 1000)}...` },
      ];
    } else {
      userContent = [{ type: 'text', text: content }];
    }

    console.log('Calling AI with input type:', type, 'mimeType:', mimeType);

    // Use Gemini 2.5 Flash via Google's OpenAI-compatible endpoint
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GOOGLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemini-2.5-flash',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI usage limit reached. Please try again later.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to process data with AI' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiResponse = (await response.json()) as AIResponse;
    console.log('AI response received');

    const messageContent = aiResponse.choices?.[0]?.message?.content;
    if (!messageContent) {
      throw new Error('No content in AI response');
    }

    // Parse the JSON response
    let result: Result;
    try {
      result = JSON.parse(messageContent) as Result;
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', messageContent);
      throw new Error('AI returned invalid response format');
    }

    // Validate response structure
    if (!result.headers || !Array.isArray(result.headers) || !result.rows || !Array.isArray(result.rows)) {
      console.error('Invalid response structure:', result);
      throw new Error('AI returned incomplete data structure');
    }

    // Ensure all rows have same length as headers
    result.rows = result.rows.map((row: any[]) => {
      const normalizedRow: string[] = Array(result.headers.length).fill('');
      row.forEach((cell: any, i: number) => {
        if (i < result.headers.length) {
          normalizedRow[i] = cell?.toString() || '';
        }
      });
      return normalizedRow;
    });

    // Ensure assumptions is an array
    if (!Array.isArray(result.assumptions)) {
      result.assumptions = [];
    }

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in process-data function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
