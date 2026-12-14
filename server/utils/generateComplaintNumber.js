const crypto = require('crypto');

async function generateComplaintNumber(ComplaintModel) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePart = `${year}${month}${day}`;

  for (let i = 0; i < 5; i += 1) {
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const candidate = `MM-${datePart}-${suffix}`;
    const exists = await ComplaintModel.exists({ complaintNumber: candidate });
    if (!exists) return candidate;
  }

  return `MM-${datePart}-${Date.now().toString().slice(-6)}`;
}

module.exports = generateComplaintNumber;
