export interface FormQuestionMap {
  name?: string;
  roleCompany?: string;
  rating?: string;
  quote?: string;
}

export interface LinkedGoogleForm {
  formId: string;
  formTitle: string;
  responderUri: string;
  editUri: string;
  questionIds: FormQuestionMap;
}

export interface ParsedFormResponse {
  responseId: string;
  name: string;
  roleCompany: string;
  rating: number;
  quote: string;
  submittedAt: string;
}

interface GoogleFormItem {
  itemId?: string;
  title?: string;
  questionItem?: {
    question?: {
      questionId?: string;
    };
  };
}

interface GoogleFormApiResponse {
  formId: string;
  info?: {
    title?: string;
    documentTitle?: string;
  };
  responderUri?: string;
  items?: GoogleFormItem[];
}

interface GoogleFormAnswer {
  questionId?: string;
  textAnswers?: {
    answers?: Array<{ value?: string }>;
  };
}

interface GoogleFormSubmission {
  responseId?: string;
  createTime?: string;
  lastSubmittedTime?: string;
  answers?: Record<string, GoogleFormAnswer>;
}

export function extractFormId(input: string): string {
  const trimmed = input.trim();
  const urlMatch = trimmed.match(/\/forms\/d\/(?:e\/)?([a-zA-Z0-9_-]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }
  return trimmed;
}

function mapQuestionsFromItems(items: GoogleFormItem[] = []): FormQuestionMap {
  const questionEntries = items
    .map((item) => ({
      title: (item.title || '').toLowerCase(),
      questionId: item.questionItem?.question?.questionId,
    }))
    .filter((entry): entry is { title: string; questionId: string } => Boolean(entry.questionId));

  const map: FormQuestionMap = {};

  for (const entry of questionEntries) {
    if (!map.name && (entry.title.includes('name') || entry.title.includes('who'))) {
      map.name = entry.questionId;
    } else if (
      !map.roleCompany &&
      (entry.title.includes('role') ||
        entry.title.includes('company') ||
        entry.title.includes('title') ||
        entry.title.includes('designation'))
    ) {
      map.roleCompany = entry.questionId;
    } else if (
      !map.rating &&
      (entry.title.includes('rating') ||
        entry.title.includes('star') ||
        entry.title.includes('score'))
    ) {
      map.rating = entry.questionId;
    } else if (
      !map.quote &&
      (entry.title.includes('review') ||
        entry.title.includes('feedback') ||
        entry.title.includes('testimonial') ||
        entry.title.includes('message') ||
        entry.title.includes('comment'))
    ) {
      map.quote = entry.questionId;
    }
  }

  // Fallback by positional order if the owner uses custom question titles
  const remaining = questionEntries.map((q) => q.questionId);
  if (!map.name && remaining[0]) map.name = remaining[0];
  if (!map.roleCompany && remaining[1]) map.roleCompany = remaining[1];
  if (!map.rating && remaining[2]) map.rating = remaining[2];
  if (!map.quote && remaining[3]) map.quote = remaining[3];

  return map;
}

export async function inspectGoogleForm(
  accessToken: string,
  rawFormInput: string
): Promise<LinkedGoogleForm> {
  const formId = extractFormId(rawFormInput);
  if (!formId) {
    throw new Error('Please enter a valid Google Form URL or Form ID.');
  }
  const safeFormId = encodeURIComponent(formId);

  const res = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(
      errBody?.error?.message ||
        'Could not load this Google Form. Verify the Form ID and make sure you own or have edit access to it.'
    );
  }

  const form = (await res.json()) as GoogleFormApiResponse;
  const questionIds = mapQuestionsFromItems(form.items);

  return {
    formId: form.formId,
    formTitle: form.info?.title || form.info?.documentTitle || 'Portfolio Reviews Form',
    responderUri:
      form.responderUri || `https://docs.google.com/forms/d/${encodeURIComponent(form.formId)}/viewform`,
    editUri: `https://docs.google.com/forms/d/${encodeURIComponent(form.formId)}/edit`,
    questionIds,
  };
}

export async function createReviewGoogleForm(accessToken: string): Promise<LinkedGoogleForm> {
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: 'Kagitha Dumani Venkatesh — Portfolio Reviews',
        documentTitle: 'Venkatesh Portfolio Reviews',
      },
    }),
  });

  if (!createRes.ok) {
    const errBody = await createRes.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Failed to create Google Form.');
  }

  const created = (await createRes.json()) as GoogleFormApiResponse;
  const safeFormId = encodeURIComponent(created.formId);

  const batchRes = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          updateFormInfo: {
            info: {
              description:
                'Share your experience working with Kagitha Dumani Venkatesh (Senior React.js Developer). Approved reviews appear on the portfolio.',
            },
            updateMask: 'description',
          },
        },
        {
          createItem: {
            item: {
              title: 'Your Full Name',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 0 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Role & Company',
              description: 'Example: Tech Lead · JTEK Software',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 1 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Rating (1 to 5)',
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: 'RADIO',
                    options: [
                      { value: '5' },
                      { value: '4' },
                      { value: '3' },
                      { value: '2' },
                      { value: '1' },
                    ],
                  },
                },
              },
            },
            location: { index: 2 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Your Review',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 3 },
          },
        },
      ],
    }),
  });

  if (!batchRes.ok) {
    const errBody = await batchRes.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Created form, but failed to add review questions.');
  }

  return inspectGoogleForm(accessToken, created.formId);
}

export async function fetchFormResponses(
  accessToken: string,
  formId: string,
  questionIds: FormQuestionMap
): Promise<ParsedFormResponse[]> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}/responses`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Failed to read Google Form responses.');
  }

  const data = (await res.json()) as { responses?: GoogleFormSubmission[] };
  const list = data.responses || [];

  return list
    .map((entry): ParsedFormResponse | null => {
      const responseId = entry.responseId || '';
      const answers = entry.answers || {};

      const readAnswer = (qId?: string) => {
        if (!qId) return '';
        return answers[qId]?.textAnswers?.answers?.[0]?.value?.trim() || '';
      };

      const allValues = Object.values(answers)
        .map((a) => a.textAnswers?.answers?.[0]?.value?.trim() || '')
        .filter(Boolean);

      const name = readAnswer(questionIds.name) || allValues[0] || '';
      const roleCompany = readAnswer(questionIds.roleCompany) || allValues[1] || 'Peer / Client';
      const ratingRaw = readAnswer(questionIds.rating);
      const quote =
        readAnswer(questionIds.quote) ||
        allValues[allValues.length - 1] ||
        '';

      const parsedRating = Number.parseInt(ratingRaw, 10);
      const rating =
        Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
          ? parsedRating
          : 5;

      if (!responseId || !name || !quote) return null;

      return {
        responseId,
        name,
        roleCompany,
        rating,
        quote,
        submittedAt: entry.lastSubmittedTime || entry.createTime || new Date().toISOString(),
      };
    })
    .filter((item): item is ParsedFormResponse => Boolean(item));
}
