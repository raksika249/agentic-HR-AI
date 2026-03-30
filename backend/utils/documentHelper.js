export const requiredDocuments = [
  "aadhaar",
  "pan",
  "degree",
  "photo"
];

export const getMissingDocuments = (uploadedDocs) => {

  const uploadedTypes = uploadedDocs.map(doc =>
    doc.documentType.toLowerCase().trim()
  );

  return requiredDocuments.filter(
    doc => !uploadedTypes.includes(doc)
  );
};