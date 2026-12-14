function sanitizeFeedbackForManagement(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const isAnon = Boolean(obj.isAnonymous);

  let submittedBy = null;
  if (!isAnon && obj.studentId && typeof obj.studentId === 'object') {
    submittedBy = {
      name: obj.studentId.name,
      studentId: obj.studentId.studentId || null,
      hostel: obj.studentId.hostel || '',
    };
  }

  delete obj.studentId;

  return {
    ...obj,
    submittedBy: isAnon ? { name: 'Anonymous Student', isAnonymous: true } : submittedBy,
  };
}

function sanitizeComplaintForManagement(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const isAnon = Boolean(obj.isAnonymous);

  let submittedBy = null;
  if (!isAnon && obj.studentId && typeof obj.studentId === 'object') {
    submittedBy = {
      name: obj.studentId.name,
      studentId: obj.studentId.studentId || null,
      hostel: obj.studentId.hostel || '',
      roomNumber: obj.studentId.roomNumber || '',
    };
  }

  delete obj.studentId;

  return {
    ...obj,
    submittedBy: isAnon ? { name: 'Anonymous Student', isAnonymous: true } : submittedBy,
  };
}

module.exports = {
  sanitizeFeedbackForManagement,
  sanitizeComplaintForManagement,
};
