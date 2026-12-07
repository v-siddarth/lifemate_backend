const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const { uploadToDrive, RESUME_FOLDER_ID } = require("../config/googleDrive");

function formatDate(date) {
  if (!date) return "Present";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function checkPageBreak(doc, spaceNeeded = 100) {
  if (doc.y + spaceNeeded > doc.page.height - doc.page.margins.bottom) {
    doc.addPage();
    return true;
  }
  return false;
}

/**
 * Generate PDF from resume data
 * @param {Object} resumeData - Resume data from Resume model
 * @param {Object} options - Additional options including user and jobSeeker details
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generateResumePDF(resumeData, options = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 60, right: 60 },
        bufferPages: true,
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const { styling = {} } = resumeData;
      const primaryColor = styling.primaryColor || "#000000";
      const accentColor = styling.accentColor || "#4169E1";
      const fontSize = styling.fontSize || 10;
      const { user, jobSeeker } = options;

      const addSectionHeader = (title) => {
        checkPageBreak(doc, 80);
        doc.moveDown(0.5);
        const lineY = doc.y;
        doc
          .moveTo(doc.page.margins.left, lineY)
          .lineTo(doc.page.width - doc.page.margins.right, lineY)
          .strokeColor("#E0E0E0")
          .lineWidth(0.5)
          .stroke();

        doc.moveDown(0.3);
        doc.x = doc.page.margins.left;
        doc
          .fontSize(11)
          .font("Helvetica-Bold")
          .fillColor(accentColor)
          .text(title.toUpperCase(), doc.page.margins.left, undefined, {
            width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
            align: "left",
          });
        doc.moveDown(0.3);
        doc.font("Helvetica").fillColor(primaryColor);
      };

      const { personalInfo, careerMedExclusive } = resumeData;
      if (!personalInfo || !personalInfo.fullName) {
        return reject(new Error("Personal info with fullName is required"));
      }

      // Generate QR Code if careerMedProfileUrl exists
      let qrCodeBuffer = null;
      if (personalInfo.careerMedProfileUrl) {
        try {
          const qrDataUrl = await QRCode.toDataURL(personalInfo.careerMedProfileUrl);
          qrCodeBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');
        } catch (e) {
          console.error("Failed to generate QR Code", e);
        }
      }

      // 1. Header (Name and QR Code)
      const startY = doc.y;
      doc
        .fontSize(26)
        .font("Helvetica-Bold")
        .fillColor("#000000")
        .text(personalInfo.fullName, { align: "left" });

      if (qrCodeBuffer) {
        doc.image(qrCodeBuffer, doc.page.width - doc.page.margins.right - 50, startY, { width: 50 });
      }
      
      // Verified Badges (CareerMed Exclusive)
      let badges = [];
      if (careerMedExclusive?.showVerifiedBadge && jobSeeker?.backgroundVerificationStatus === 'Verified') badges.push("✓ Profile Verified");
      if (careerMedExclusive?.showRegistrationVerified && jobSeeker?.professionalInfo?.councilNo) badges.push("✓ Registration Verified");
      if (careerMedExclusive?.showMobileVerified && user?.isMobileVerified) badges.push("✓ Mobile Verified");
      if (careerMedExclusive?.showEmailVerified && user?.isVerified) badges.push("✓ Email Verified");
      
      if (badges.length > 0) {
        doc.moveDown(0.2);
        doc.fontSize(9).font("Helvetica-Oblique").fillColor("#28a745").text(badges.join("  |  "));
      }

      doc.moveDown(0.5);

      // Contact & Basic Info
      doc.fontSize(fontSize).font("Helvetica").fillColor(primaryColor);
      const contactInfo = [];
      if (personalInfo.email) contactInfo.push(`Email: ${personalInfo.email}`);
      if (personalInfo.phone) contactInfo.push(`Phone: ${personalInfo.phone}`);
      if (personalInfo.whatsappNumber) contactInfo.push(`WhatsApp: ${personalInfo.whatsappNumber}`);
      if (personalInfo.linkedIn) contactInfo.push(`LinkedIn: ${personalInfo.linkedIn}`);
      if (personalInfo.gender) contactInfo.push(`Gender: ${personalInfo.gender}`);
      if (personalInfo.nationality) contactInfo.push(`Nationality: ${personalInfo.nationality}`);
      if (personalInfo.maritalStatus) contactInfo.push(`Marital Status: ${personalInfo.maritalStatus}`);
      
      // Address
      if (personalInfo.address?.city) {
        const addr = [personalInfo.address.city, personalInfo.address.state, personalInfo.address.country].filter(Boolean).join(", ");
        contactInfo.push(`Location: ${addr}`);
      }

      doc.text(contactInfo.join(" | "), { align: "left" });

      // 2. Professional Details
      const { professionalDetails } = resumeData;
      if (professionalDetails && (professionalDetails.currentDesignation || professionalDetails.totalExperience)) {
        addSectionHeader("Professional Details");
        const details = [];
        if (professionalDetails.currentDesignation) details.push(`Designation: ${professionalDetails.currentDesignation}`);
        if (professionalDetails.department) details.push(`Department: ${professionalDetails.department}`);
        if (professionalDetails.currentEmployer) details.push(`Current Employer: ${professionalDetails.currentEmployer}`);
        if (professionalDetails.totalExperience) details.push(`Total Experience: ${professionalDetails.totalExperience} years`);
        if (professionalDetails.employmentTypePreferred?.length) details.push(`Preferred Type: ${professionalDetails.employmentTypePreferred.join(', ')}`);
        if (professionalDetails.preferredShifts?.length) details.push(`Preferred Shift: ${professionalDetails.preferredShifts.join(', ')}`);
        if (professionalDetails.noticePeriod) details.push(`Notice Period: ${professionalDetails.noticePeriod}`);
        
        doc.fontSize(fontSize).text(details.join(" | "));
      }

      // 3. Professional Summary
      if (resumeData.summary) {
        addSectionHeader("Professional Summary");
        doc.fontSize(fontSize).text(resumeData.summary, { align: "justify" });
      }

      // 4. Career Objective
      if (resumeData.careerObjective) {
        addSectionHeader("Career Objective");
        doc.fontSize(fontSize).text(resumeData.careerObjective, { align: "justify" });
      }

      // 5. Educational Qualifications
      if (resumeData.education && resumeData.education.length > 0) {
        const visibleEd = resumeData.education.filter(e => e.isVisible !== false);
        if (visibleEd.length > 0) {
          addSectionHeader("Educational Qualifications");
          visibleEd.forEach((ed) => {
            checkPageBreak(doc, 40);
            doc.font("Helvetica-Bold").text(ed.degree + (ed.field ? ` in ${ed.field}` : ''));
            doc.font("Helvetica").text(`${ed.institution}${ed.university ? `, ${ed.university}` : ''}`);
            doc.text(`${ed.yearOfCompletion} ${ed.grade ? `| Grade: ${ed.grade}` : ''}`);
            doc.moveDown(0.5);
          });
        }
      }

      // 6. Registration / License Details
      if (resumeData.registrationDetails && resumeData.registrationDetails.length > 0) {
        const visibleReg = resumeData.registrationDetails.filter(r => r.isVisible !== false);
        if (visibleReg.length > 0) {
          addSectionHeader("Registration / License Details");
          visibleReg.forEach((reg) => {
            checkPageBreak(doc, 30);
            doc.font("Helvetica-Bold").text(`${reg.registrationType} - ${reg.registrationNumber}`);
            doc.font("Helvetica").text(`Authority: ${reg.authority} | Valid Till: ${formatDate(reg.validTill)}`);
            doc.moveDown(0.5);
          });
        }
      }

      // 7. Work Experience
      if (resumeData.workExperience && resumeData.workExperience.length > 0) {
        const visibleExp = resumeData.workExperience.filter(e => e.isVisible !== false);
        if (visibleExp.length > 0) {
          addSectionHeader("Work Experience");
          visibleExp.forEach((exp) => {
            checkPageBreak(doc, 60);
            doc.font("Helvetica-Bold").text(exp.position);
            doc.font("Helvetica-Oblique").text(`${exp.company}${exp.location ? `, ${exp.location}` : ''}`);
            const dateStr = `${formatDate(exp.startDate)} - ${exp.isCurrent ? "Present" : formatDate(exp.endDate)}`;
            doc.font("Helvetica").text(dateStr);
            if (exp.department) doc.text(`Department: ${exp.department}`);
            if (exp.description) {
              doc.moveDown(0.2);
              doc.text(exp.description);
            }
            if (exp.achievements && exp.achievements.length > 0) {
              doc.moveDown(0.2);
              doc.font("Helvetica-Bold").text("Key Achievements:");
              doc.font("Helvetica");
              exp.achievements.forEach(ach => doc.text(`• ${ach}`));
            }
            doc.moveDown(0.5);
          });
        }
      }

      // 8-10. Skills (Areas of Expertise, Technical, Clinical)
      const renderSkillList = (title, skillsArray) => {
        if (skillsArray && skillsArray.length > 0) {
          addSectionHeader(title);
          doc.fontSize(fontSize).text(skillsArray.join(" • "));
        }
      };
      
      renderSkillList("Areas of Expertise", resumeData.areasOfExpertise);
      renderSkillList("Technical Skills", resumeData.technicalSkills);
      renderSkillList("Clinical / Professional Skills", resumeData.clinicalSkills);

      // 11. Certifications
      if (resumeData.certifications && resumeData.certifications.length > 0) {
        const visibleCert = resumeData.certifications.filter(c => c.isVisible !== false);
        if (visibleCert.length > 0) {
          addSectionHeader("Certifications");
          visibleCert.forEach((cert) => {
            checkPageBreak(doc, 30);
            doc.font("Helvetica-Bold").text(cert.name);
            doc.font("Helvetica").text(`${cert.issuingOrganization} | Issued: ${formatDate(cert.issueDate)}`);
            doc.moveDown(0.5);
          });
        }
      }

      // 12. Workshops
      if (resumeData.workshops && resumeData.workshops.length > 0) {
        const visibleWorkshops = resumeData.workshops.filter(w => w.isVisible !== false);
        if (visibleWorkshops.length > 0) {
          addSectionHeader("Workshops / CMEs / Conferences");
          visibleWorkshops.forEach((w) => {
            checkPageBreak(doc, 30);
            doc.font("Helvetica-Bold").text(w.event);
            doc.font("Helvetica").text(`${w.organization} | ${w.year} | Role: ${w.role}`);
            doc.moveDown(0.5);
          });
        }
      }

      // 13-14. Research & Awards
      renderSkillList("Research & Publications", resumeData.researchPublications);
      renderSkillList("Awards & Achievements", resumeData.awards);

      // 15. Projects
      if (resumeData.projects && resumeData.projects.length > 0) {
        const visibleProj = resumeData.projects.filter(p => p.isVisible !== false);
        if (visibleProj.length > 0) {
          addSectionHeader("Projects");
          visibleProj.forEach((proj) => {
            checkPageBreak(doc, 40);
            doc.font("Helvetica-Bold").text(proj.title);
            if (proj.description) doc.font("Helvetica").text(proj.description);
            if (proj.url) doc.fillColor(accentColor).text(proj.url).fillColor(primaryColor);
            doc.moveDown(0.5);
          });
        }
      }

      // 16. Languages
      if (resumeData.languages && resumeData.languages.length > 0) {
        const visibleLang = resumeData.languages.filter(l => l.isVisible !== false);
        if (visibleLang.length > 0) {
          addSectionHeader("Languages Known");
          visibleLang.forEach((l) => {
            checkPageBreak(doc, 20);
            const prof = [];
            if (l.read) prof.push("Read");
            if (l.write) prof.push("Write");
            if (l.speak) prof.push("Speak");
            doc.font("Helvetica").text(`${l.name} - ${prof.join(", ")}`);
          });
        }
      }

      // 17-20. Memberships & Soft Skills
      renderSkillList("Professional Memberships", resumeData.professionalMemberships);
      renderSkillList("Computer Skills", resumeData.computerSkills);
      renderSkillList("Soft Skills", resumeData.softSkills);
      renderSkillList("Volunteer Work", resumeData.volunteerWork);

      // 21. References
      if (resumeData.references && resumeData.references.length > 0) {
        const visibleRefs = resumeData.references.filter(r => r.isVisible !== false);
        if (visibleRefs.length > 0) {
          addSectionHeader("References");
          visibleRefs.forEach((ref) => {
            checkPageBreak(doc, 30);
            doc.font("Helvetica-Bold").text(ref.name);
            doc.font("Helvetica").text(`${ref.designation}, ${ref.organization}`);
            doc.text(`${ref.email} | ${ref.mobile}`);
            doc.moveDown(0.5);
          });
        }
      }

      // 22. Declaration
      if (resumeData.declaration && resumeData.declaration.text) {
        addSectionHeader("Declaration");
        doc.font("Helvetica-Oblique").text(`"${resumeData.declaration.text}"`);
        doc.moveDown();
        doc.font("Helvetica").text(`Date: ${resumeData.declaration.date ? formatDate(resumeData.declaration.date) : ''}`);
        doc.text(`Place: ${resumeData.declaration.place || ''}`);
      }

      // Footer
      const pages = doc.bufferedPageRange();
      for (let i = 0; i < pages.count; i++) {
        doc.switchToPage(i);
        const footerY = doc.page.height - 40;
        doc
          .moveTo(doc.page.margins.left, footerY - 10)
          .lineTo(doc.page.width - doc.page.margins.right, footerY - 10)
          .strokeColor("#E0E0E0")
          .lineWidth(0.5)
          .stroke();

        doc
          .fontSize(8)
          .font("Helvetica")
          .fillColor("#999999")
          .text(
            `Generated by CareerMed | Page ${i + 1} of ${pages.count}`,
            doc.page.margins.left,
            footerY,
            { align: "center", width: doc.page.width - doc.page.margins.left - doc.page.margins.right }
          );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate PDF and upload to Google Drive
 */
async function generateAndUploadResumePDF(resumeData, _jobSeekerId, options = {}) {
  try {
    const pdfBuffer = await generateResumePDF(resumeData, options);
    const fileName = `${resumeData.personalInfo?.fullName?.replace(/[^a-z0-9]/gi, "_") || "Resume"}_${Date.now()}.pdf`;

    const uploadResult = await uploadToDrive(pdfBuffer, fileName, RESUME_FOLDER_ID, "application/pdf");

    return {
      url: uploadResult.webViewLink,
      driveFileId: uploadResult.fileId || uploadResult.id,
      fileName,
    };
  } catch (error) {
    console.error("Error in generateAndUploadResumePDF:", error);
    throw error;
  }
}

module.exports = {
  generateResumePDF,
  generateAndUploadResumePDF,
};
