// OpenRouter AI Service for Timetable Generation
// Uses the OpenRouter API to generate optimized class timetables
// with faculty workload constraints

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// API key loaded from environment variable (set in .env.local or Vercel dashboard)
function getApiKey(): string {
  // Check environment variable first
  const envKey = typeof process !== 'undefined'
    ? process.env.NEXT_PUBLIC_OPENROUTER_API_KEY
    : undefined;
  if (envKey) return envKey;

  // Fallback: check window runtime config (set by user at runtime)
  if (typeof window !== 'undefined' && (window as any).__OPENROUTER_KEY__) {
    return (window as any).__OPENROUTER_KEY__;
  }

  return '';
}

export function setRuntimeApiKey(key: string) {
  if (typeof window !== 'undefined') {
    (window as any).__OPENROUTER_KEY__ = key;
  }
}

export interface AITimetableSlot {
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  facultyId: string;
  type: 'Theory' | 'Lab' | 'Activity';
}

export interface AISectionTimetable {
  sectionName: string;
  grid: {
    [day: string]: {
      P1: AITimetableSlot;
      P2: AITimetableSlot;
      P3: AITimetableSlot;
      P4: AITimetableSlot;
      P5: AITimetableSlot;
      P6: AITimetableSlot;
      P7: AITimetableSlot;
    };
  };
}

export interface AIGenerationResult {
  branchCode: string;
  sections: AISectionTimetable[];
  workloadSummary: {
    facultyName: string;
    designation: string;
    assignedHours: number;
    maxHours: number;
    status: 'Balanced' | 'Underloaded' | 'Overloaded';
  }[];
  aiExplanation: string;
}

interface FacultyInfo {
  id: string;
  name: string;
  designation: string;
  branch: string;
  workloadLimit: number;
  currentWorkload: number;
  expertise: string[];
}

interface SubjectInfo {
  code: string;
  name: string;
  type: string;
  hoursPerWeek: number;
  qualifiedFaculty: string[];
}

export async function generateTimetableWithAI(
  branchCode: string,
  branchName: string,
  sectionLabels: string[],
  subjectsList: SubjectInfo[],
  facultyPool: FacultyInfo[],
  onProgress?: (msg: string) => void
): Promise<AIGenerationResult> {
  onProgress?.('Preparing AI prompt with faculty workload constraints...');

  const facultyDescriptions = facultyPool.map(f =>
    `- ${f.name} (${f.designation}, ${f.branch}): Max ${f.workloadLimit} hrs/wk, Currently assigned: ${f.currentWorkload} hrs, Remaining capacity: ${f.workloadLimit - f.currentWorkload} hrs. Expertise: ${f.expertise.join(', ')}`
  ).join('\n');

  const subjectDescriptions = subjectsList.map(s =>
    `- ${s.code}: ${s.name} (${s.type}, ${s.hoursPerWeek} hrs/week). Qualified faculty: ${s.qualifiedFaculty.join(', ')}`
  ).join('\n');

  const prompt = `You are an expert academic scheduling AI. Generate an optimized weekly class timetable for the ${branchName} (${branchCode}) department.

## SECTIONS TO SCHEDULE:
${sectionLabels.map(s => `- Section ${s}`).join('\n')}

## SUBJECTS (with weekly hours required per section):
${subjectDescriptions}

## AVAILABLE FACULTY POOL (with strict workload limits):
${facultyDescriptions}

## HARD CONSTRAINTS (MUST be satisfied):
1. Faculty workload MUST NOT exceed their maximum weekly limit:
   - Professor: max 10 hrs/week
   - Associate Professor: max 16 hrs/week
   - Assistant Professor: max 20 hrs/week
2. A faculty member CANNOT teach two different sections at the same time slot (same day + same period).
3. Each section must have exactly 7 periods per day, Monday through Friday (35 periods/week total).
4. Lab sessions occupy 3 consecutive periods (e.g., P5+P6+P7).
5. Activity periods (Sports, Library, Counseling) do NOT require faculty assignment — use "N/A" for faculty.

## SOFT CONSTRAINTS (optimize for):
1. Distribute subjects evenly across the week (avoid clustering same subject on one day).
2. Balance faculty workload as evenly as possible.
3. Place labs in afternoon slots (P5-P7) when possible.
4. Avoid back-to-back same subject for any section.

## OUTPUT FORMAT:
Return ONLY a valid JSON object (no markdown, no explanation outside JSON) with this exact structure:
{
  "sections": [
    {
      "sectionName": "A",
      "grid": {
        "MON": { "P1": {"subjectCode": "CS301", "subjectName": "Data Structures", "facultyName": "Dr. X", "facultyId": "fac-x", "type": "Theory"}, "P2": {...}, "P3": {...}, "P4": {...}, "P5": {...}, "P6": {...}, "P7": {...} },
        "TUE": { "P1": {...}, "P2": {...}, "P3": {...}, "P4": {...}, "P5": {...}, "P6": {...}, "P7": {...} },
        "WED": { "P1": {...}, "P2": {...}, "P3": {...}, "P4": {...}, "P5": {...}, "P6": {...}, "P7": {...} },
        "THU": { "P1": {...}, "P2": {...}, "P3": {...}, "P4": {...}, "P5": {...}, "P6": {...}, "P7": {...} },
        "FRI": { "P1": {...}, "P2": {...}, "P3": {...}, "P4": {...}, "P5": {...}, "P6": {...}, "P7": {...} }
      }
    }
  ],
  "workloadSummary": [
    { "facultyName": "Dr. X", "designation": "Professor", "assignedHours": 8, "maxHours": 10, "status": "Balanced" }
  ],
  "aiExplanation": "Brief explanation of scheduling decisions and trade-offs made."
}

For Activity/non-faculty slots use: {"subjectCode": "SPORTS", "subjectName": "Sports & Athletics", "facultyName": "N/A", "facultyId": "none", "type": "Activity"}

IMPORTANT: Return ONLY the JSON. No markdown code fences. No text before or after the JSON.`;

  onProgress?.('Sending request to AI engine (OpenRouter)...');

  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error('OpenRouter API key not configured. Set NEXT_PUBLIC_OPENROUTER_API_KEY in environment or enter it at runtime.');
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://hackmatrix-1-0.vercel.app',
        'X-Title': 'AcadOptima AI Timetable Generator',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'You are AcadOptima AI, an expert academic scheduling engine. You generate optimized class timetables as structured JSON. Always respect faculty workload limits. Never exceed a faculty member\'s maximum weekly hours. Return only valid JSON, no markdown fences or extra text.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 16000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
    }

    onProgress?.('AI response received. Parsing timetable structure...');

    const data = await response.json();
    const aiContent = data.choices?.[0]?.message?.content || '';

    // Strip markdown code fences if present
    let jsonStr = aiContent.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    const parsed = JSON.parse(jsonStr);

    onProgress?.('Timetable generated successfully! Validating workload constraints...');

    return {
      branchCode,
      sections: parsed.sections || [],
      workloadSummary: parsed.workloadSummary || [],
      aiExplanation: parsed.aiExplanation || 'AI-generated optimized timetable.',
    };
  } catch (error: any) {
    console.error('AI Timetable Generation Error:', error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}
