// Sample scenarios — each runs the full real pipeline (vision → review → jurisdiction → intake → eligibility).
// contractFile: path under /public (client serves it; client converts to JPEG for vision).
// intakeAnswers: [fee answer, salary answer, exit answer] — pre-filled but still editable.

module.exports = [
  {
    id: 'ahmed',
    label: "Ahmed's story",
    description: "3-year worker · resignation vs. let go conflict · paid recruitment fee",
    tags: ['Conflict detected', 'Recruitment fee', 'UAE'],
    contractFile: '/samples/contract_ahmed.svg',
    intakeAnswers: [
      'Yes. I paid AED 3,500 to an agent in India before I came here.',
      'Bank account — my salary always came through WPS.',
      "They told me to stop coming in. My manager said there was no more work for me. I didn't choose to leave.",
    ],
  },
  {
    id: 'maria',
    label: "Maria's story",
    description: "2.5-year worker · clean termination · no conflicts",
    tags: ['Clean termination', 'UAE'],
    contractFile: '/samples/contract_maria.svg',
    intakeAnswers: [
      'No, I did not pay any fee to get this job.',
      'Bank account, always via WPS.',
      'The company let me go. They said the project ended and they did not need my role anymore.',
    ],
  },
  {
    id: 'sara',
    label: "Sara's story",
    description: "Domestic worker · cash salary · paid recruitment fee · excluded from ILOE",
    tags: ['Domestic worker', 'Cash salary', 'Excluded from insurance'],
    contractFile: '/samples/contract_sara.svg',
    intakeAnswers: [
      'Yes. I paid AED 5,000 to an agent before I came. They said it was for the visa.',
      'Cash. My employer gave me cash every month. No bank account was used.',
      'They told me to leave. The family said they did not need a helper anymore.',
    ],
  },
];
