import { Request, Response } from 'express';
import { parse } from 'csv-parse/sync';
import { Course } from '../models/Course';
import { getRedis, DEFAULT_TTL_SECONDS } from '../config/redis';

export async function uploadCourses(req: Request, res: Response) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'CSV file is required in field "file"' });
    }

    const csvText = req.file.buffer.toString('utf-8');
    const records = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as any[];

    if (!records.length) {
      return res.status(400).json({ message: 'No records found in CSV' });
    }

    // Helper to parse comma-separated strings
    const parseArray = (val: any): string[] => {
      if (!val) return [];
      return String(val).split(',').map(s => s.trim()).filter(Boolean);
    };
    
    // Helper to parse Yes/No to boolean
    const parseBool = (val: any): boolean => {
      const str = String(val || '').trim().toLowerCase();
      return str === 'yes' || str === 'true' || str === '1';
    };

    // Helper to parse numbers
    const parseNum = (val: any): number | undefined => {
      const num = parseFloat(String(val || '').trim());
      return isNaN(num) ? undefined : num;
    };

    // Normalize keys and build bulk ops
    const ops = records.map((r) => {
      const course = {
        uniqueId: String(r['Unique ID'] || r.uniqueId || r.id || '').trim(),
        course_id: String(r['Unique ID'] || r.uniqueId || r.id || '').trim(), // legacy compatibility
        courseName: String(r['Course Name'] || r.courseName || '').trim(),
        courseCode: String(r['Course Code'] || r.courseCode || '').trim() || undefined,
        universityCode: String(r['University Code'] || r.universityCode || '').trim() || undefined,
        universityName: String(r['University Name'] || r.universityName || '').trim() || undefined,
        departmentSchool: String(r['Department/School'] || r.departmentSchool || '').trim() || undefined,
        disciplineMajor: String(r['Discipline/Major'] || r.disciplineMajor || '').trim() || undefined,
        specialization: String(r['Specialization'] || r.specialization || '').trim() || undefined,
        courseLevel: String(r['Course Level'] || r.courseLevel || '').trim() || undefined,
        overviewDescription: String(r['Overview/Description'] || r.overviewDescription || '').trim() || undefined,
        summary: String(r['Summary'] || r.summary || '').trim() || undefined,
        prerequisites: parseArray(r['Prerequisites (comma-separated)'] || r.prerequisites),
        learningOutcomes: parseArray(r['Learning Outcomes (comma-separated)'] || r.learningOutcomes),
        teachingMethodology: String(r['Teaching Methodology'] || r.teachingMethodology || '').trim() || undefined,
        assessmentMethods: parseArray(r['Assessment Methods (comma-separated)'] || r.assessmentMethods),
        credits: parseNum(r['Credits'] || r.credits),
        durationMonths: parseNum(r['Duration (Months)'] || r.durationMonths),
        languageOfInstruction: String(r['Language of Instruction'] || r.languageOfInstruction || '').trim() || undefined,
        syllabusUrl: String(r['Syllabus URL'] || r.syllabusUrl || '').trim() || undefined,
        keywords: parseArray(r['Keywords (comma-separated)'] || r.keywords),
        professorName: String(r['Professor Name'] || r.professorName || '').trim() || undefined,
        professorEmail: String(r['Professor Email'] || r.professorEmail || '').trim() || undefined,
        officeLocation: String(r['Office Location'] || r.officeLocation || '').trim() || undefined,
        openForIntake: String(r['Open for Intake (Year/Semester)'] || r.openForIntake || '').trim() || undefined,
        admissionOpenYears: String(r['Admission Open Years'] || r.admissionOpenYears || '').trim() || undefined,
        attendanceType: String(r['Attendance Type'] || r.attendanceType || '').trim() || undefined,
        firstYearTuitionFee: parseNum(r['1st Year Tuition Fee'] || r.firstYearTuitionFee),
        totalTuitionFee: parseNum(r['Total Tuition Fee'] || r.totalTuitionFee),
        tuitionFeeCurrency: String(r['Tuition Fee Currency'] || r.tuitionFeeCurrency || '').trim() || undefined,
        applicationFeeAmount: parseNum(r['Application Fee Amount'] || r.applicationFeeAmount),
        applicationFeeCurrency: String(r['Application Fee Currency'] || r.applicationFeeCurrency || '').trim() || undefined,
        applicationFeeWaived: parseBool(r['Application Fee Waived (Yes/No)'] || r.applicationFeeWaived),
        requiredApplicationMaterials: String(r['Required Application Materials'] || r.requiredApplicationMaterials || '').trim() || undefined,
        twelfthGradeRequirement: String(r['12th Grade Requirement'] || r.twelfthGradeRequirement || '').trim() || undefined,
        undergraduateDegreeRequirement: String(r['Undergraduate Degree Requirement'] || r.undergraduateDegreeRequirement || '').trim() || undefined,
        minimumIELTSScore: parseNum(r['Minimum IELTS Score'] || r.minimumIELTSScore),
        minimumTOEFLScore: parseNum(r['Minimum TOEFL Score'] || r.minimumTOEFLScore),
        minimumPTEScore: parseNum(r['Minimum PTE Score'] || r.minimumPTEScore),
        minimumDuolingoScore: parseNum(r['Minimum Duolingo Score'] || r.minimumDuolingoScore),
        minimumCambridgeEnglishScore: String(r['Minimum Cambridge English Score'] || r.minimumCambridgeEnglishScore || '').trim() || undefined,
        otherEnglishTestsAccepted: String(r['Other English Tests Accepted'] || r.otherEnglishTestsAccepted || '').trim() || undefined,
        greRequired: parseBool(r['GRE Required (Yes/No)'] || r.greRequired),
        greScore: String(r['GRE Score'] || r.greScore || '').trim() || undefined,
        gmatRequired: parseBool(r['GMAT Required (Yes/No)'] || r.gmatRequired),
        gmatScore: String(r['GMAT Score'] || r.gmatScore || '').trim() || undefined,
        satRequired: parseBool(r['SAT Required (Yes/No)'] || r.satRequired),
        satScore: String(r['SAT Score'] || r.satScore || '').trim() || undefined,
        actRequired: parseBool(r['ACT Required (Yes/No)'] || r.actRequired),
        actScore: String(r['ACT Score'] || r.actScore || '').trim() || undefined,
        waiverOptions: String(r['Waiver Options'] || r.waiverOptions || '').trim() || undefined,
        partnerCourse: parseBool(r['Partner Course (Yes/No)'] || r.partnerCourse),
        ftRanking2024: parseNum(r['FT Ranking 2024'] || r.ftRanking2024),
        acceptanceRate: parseNum(r['Acceptance Rate'] || r.acceptanceRate),
        domesticApplicationDeadline: String(r['Domestic Application Deadline'] || r.domesticApplicationDeadline || '').trim() || undefined,
        internationalApplicationDeadline: String(r['International Application Deadline'] || r.internationalApplicationDeadline || '').trim() || undefined,
        courseUrl: String(r['Course URL'] || r.courseUrl || '').trim() || undefined,
      };
      if (!course.uniqueId || !course.courseName) return null;
      return {
        updateOne: {
          filter: { uniqueId: course.uniqueId },
          update: { $set: course },
          upsert: true,
        },
      };
    }).filter(Boolean) as any[];

    if (!ops.length) {
      return res.status(400).json({ message: 'No valid rows with course_id and title' });
    }

    const result = await Course.bulkWrite(ops, { ordered: false });

    // Invalidate simple caches that may be affected
    try {
      const redis = getRedis();
      if (redis) {
        await redis.flushdb(); // simple approach for demo; in prod, use key patterns
      }
    } catch (e) {
      // ignore cache errors
    }

    return res.json({ message: 'Courses uploaded', upserted: result.upsertedCount ?? 0, modified: result.modifiedCount ?? 0 });
  } catch (err: any) {
    console.error('[courses.upload] error', err);
    return res.status(500).json({ message: 'Failed to upload CSV', error: err?.message });
  }
}

export async function getCourseById(req: Request, res: Response) {
  const id = req.params.id;
  const key = `course:${id}`;
  try {
    const redis = getRedis();
    if (redis) {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    }
  } catch (e) {
    // cache miss or error, continue
  }

  try {
    const doc = await Course.findOne({ uniqueId: id }).lean();
    if (!doc) return res.status(404).json({ message: 'Course not found' });
    try {
      const redis = getRedis();
      if (redis) {
        await redis.setex(key, DEFAULT_TTL_SECONDS, JSON.stringify(doc));
      }
    } catch {}
    return res.json(doc);
  } catch (err: any) {
    console.error('[courses.getById] error', err);
    return res.status(500).json({ message: 'Failed to fetch course', error: err?.message });
  }
}

export async function searchCourses(req: Request, res: Response) {
  const q = String(req.query.q || '').trim();
  const page = Math.max(parseInt(String(req.query.page || '1'), 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(String(req.query.limit || '20'), 10) || 20, 1), 100);
  const key = `course_search:${q}:${page}:${limit}`;

  try {
    if (q.length) {
      const redis = getRedis();
      if (redis) {
        const cached = await redis.get(key);
        if (cached) return res.json(JSON.parse(cached));
      }
    }
  } catch {}

  try {
    const useText = q.length > 0;
    let docs = await Course.find(useText ? { $text: { $search: q } } : {})
      .select(useText ? { score: { $meta: 'textScore' } } : {})
      .sort(useText ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // Regex fallback if no text results and a query exists
    if (useText && docs.length === 0) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      docs = await Course.find({
        $or: [
          { courseName: rx },
          { specialization: rx },
          { disciplineMajor: rx },
          { keywords: rx },
          { overviewDescription: rx },
          { summary: rx },
          { departmentSchool: rx },
          { universityName: rx },
          { courseCode: rx },
          { professorName: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
    }

    const payload = { results: docs, page, limit, count: docs.length };

    try {
      if (q.length) {
        const redis = getRedis();
        if (redis) {
          await redis.setex(key, DEFAULT_TTL_SECONDS, JSON.stringify(payload));
        }
      }
    } catch {}

    return res.json(payload);
  } catch (err: any) {
    console.error('[courses.search] error', err);
    return res.status(500).json({ message: 'Failed to search courses', error: err?.message });
  }
}
