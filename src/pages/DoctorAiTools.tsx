import React from 'react';
import MainLayout from '../layouts/MainLayout';
import AiChatInterface, { ChatMessage } from '../components/common/AiChatInterface';
import { DOCTOR_API, authFetch } from '../services/api';
import { ApiResponse, CvExtractResult } from '../types';

const prettyKey = (k: string) =>
  k.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());

const DoctorAiTools: React.FC = () => {
  const handleSendMessage = async (userText: string): Promise<ChatMessage> => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const res: ApiResponse<CvExtractResult> = await authFetch(`${DOCTOR_API}/api/v1/doctors/ai/extract-cv`, {
        method: 'POST',
        body: JSON.stringify({ cvText: userText.trim() }),
      });

      const data = res.data;
      if (data && Object.keys(data).length > 0) {
        const formattedLines = Object.entries(data)
          .map(([k, v]) => `• ${prettyKey(k)}: ${v || 'N/A'}`)
          .join('\n');

        return {
          id: String(Date.now()),
          sender: 'ai',
          text: `Here are the extracted fields from the CV:\n\n${formattedLines}`,
          timestamp: time,
          parsedData: {
            explanation: `Successfully extracted ${Object.keys(data).length} structured fields from the CV:\n\n${formattedLines}`,
            suggestedQuestions: [
              'Extract medical licenses & qualifications',
              'Summarize clinical experience years',
              'Check hospital affiliation details',
            ],
          },
        };
      }

      return {
        id: String(Date.now()),
        sender: 'ai',
        text: 'I analyzed the input text. No specific CV fields could be extracted. Please paste a full doctor CV or bio text.',
        timestamp: time,
      };
    } catch {
      return {
        id: String(Date.now()),
        sender: 'ai',
        text: 'AI CV extraction is currently unavailable or requires Doctor/Admin permissions. Please verify your role and try again.',
        timestamp: time,
      };
    }
  };

  return (
    <MainLayout searchPlaceholder="Search AI clinical tools...">
      <div className="p-4 sm:p-6">
        <AiChatInterface
          title="Doctor AI Assistant & CV Extractor"
          subtitle="Paste a doctor's CV or clinical bio to extract structured qualifications, experience, and contact details."
          placeholder="Paste doctor CV text or clinical bio here…"
          examplePrompts={[
            'Dr. Sarah Jenkins, Senior Cardiologist with 15 years experience at Johns Hopkins. License: MD-99201.',
            'Dr. Michael Chen, Neurologist specializing in stroke management. 10 years experience.',
            'Dr. Amanda Vance, Pediatric Specialist. Qualifications: MBBS, FWACP.',
          ]}
          onSendMessage={handleSendMessage}
          quickActionPath="/doctors"
          quickActionLabel="View Doctors Directory"
        />
      </div>
    </MainLayout>
  );
};

export default DoctorAiTools;
