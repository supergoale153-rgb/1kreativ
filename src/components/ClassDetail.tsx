import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Upload, FileText, Trash2, Clock, Eye, Download,
  CheckCircle, Users, X, Star, File, Image, FileSpreadsheet,
  FileCode, Music, Video, GraduationCap, AlertCircle
} from 'lucide-react';

interface KFile {
  id: string;
  title: string;
  file_type: string;
  file_url: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  expires_at: string;
  created_at: string;
  teacher_id: string;
}

interface Student {
  id: string;
  student_id: string;
  joined_at: string;
  full_name?: string;
  email?: string;
}

interface FileView {
  id: string;
  file_id: string;
  student_id: string;
  viewed_at: string | null;
  downloaded_at: string | null;
}

interface Submission {
  id: string;
  file_id: string;
  student_id: string;
  file_url: string;
  file_name: string;
  grade: string | null;
  graded_at: string | null;
  submitted_at: string;
  full_name?: string;
}

const GRADES = ['U', 'D-', 'D', 'C-', 'C', 'B-', 'B', 'A-', 'A', 'A*', 'A+'];

const FILE_TYPE_ICONS: Record<string, React.ElementType> = {
  notes: FileText,
  exam: FileSpreadsheet,
  homework: FileCode,
};

const FILE_TYPE_COLORS: Record<string, string> = {
  notes: 'bg-blue-50 text-blue-600',
  exam: 'bg-red-50 text-red-600',
  homework: 'bg-green-50 text-green-600',
};

function getFileIcon(mimeType: string | null) {
  if (!mimeType) return File;
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.includes('pdf')) return FileText;
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('video')) return Video;
  if (mimeType.includes('audio')) return Music;
  return File;
}

function formatSize(bytes: number | null) {
  if (!bytes) return 'Unknown';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}



export default function ClassDetail() {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [role, setRole] = useState<string | null>(null);
  const [className, setClassName] = useState('');
  const [files, setFiles] = useState<KFile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [fileViews, setFileViews] = useState<FileView[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'files' | 'students' | 'submissions'>('files');

  // Upload state
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<'notes' | 'exam' | 'homework'>('notes');
  const [uploadDuration, setUploadDuration] = useState(1440); // 1 day in minutes
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Grade modal
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [selectedGrade, setSelectedGrade] = useState('');

  const fetchData = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setUserId(userData.user.id);

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userData.user.id)
      .maybeSingle();
    setRole(profile?.role || null);

    const { data: classData } = await supabase
      .from('classes')
      .select('*')
      .eq('id', classId)
      .maybeSingle();
    if (classData) setClassName(classData.name);

    const { data: filesData } = await supabase
      .from('files')
      .select('*')
      .eq('class_id', classId)
      .order('created_at', { ascending: false });
    setFiles(filesData || []);

    const { data: membersData } = await supabase
      .from('class_members')
      .select(`
  *,
  profiles (
    id,
    full_name
  )
`)
      .eq('class_id', classId);
    const enrichedStudents = (membersData || []).map((m: any) => ({
      id: m.id,
      student_id: m.student_id,
      joined_at: m.joined_at,
      full_name: m.profiles?.full_name || 'Unknown',
      email: m.profiles?.email || '',
    }));
    setStudents(enrichedStudents);

    const { data: viewsData } = await supabase
      .from('file_views')
      .select('*')
      .in('file_id', (filesData || []).map((f: any) => f.id));
    setFileViews(viewsData || []);

    const { data: subsData } = await supabase
      .from('submissions')
      .select('*, profiles(full_name)')
      .in('file_id', (filesData || []).map((f: any) => f.id));
    const enrichedSubs = (subsData || []).map((s: any) => ({
      ...s,
      full_name: s.profiles?.full_name || 'Unknown',
    }));
    setSubmissions(enrichedSubs);
    setLoading(false);
  }, [classId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!classId) return;
    const channel = supabase
      .channel(`class-${classId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'files', filter: `class_id=eq.${classId}` }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'class_members', filter: `class_id=eq.${classId}` }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'file_views' }, () => {
        fetchData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, () => {
        fetchData();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [classId, fetchData]);

const handleUpload = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!uploadFile || !uploadTitle || !classId) return;

  setUploading(true);

  const fileExt = uploadFile.name.split('.').pop();
  const filePath = `${classId}/${Date.now()}_${Math.random()
    .toString(36)
    .substring(7)}.${fileExt}`;

  // Upload to Storage
  const { error: uploadError } = await supabase.storage
    .from('class-files')
    .upload(filePath, uploadFile);

  console.log("Upload error:", uploadError);
  console.log("File path:", filePath);

  if (uploadError) {
    console.error(uploadError);
    setUploading(false);
    return;
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('class-files')
    .getPublicUrl(filePath);

  const expiresAt = new Date(
    Date.now() + uploadDuration * 60 * 1000
  );

  // Save file to database
  const { data: user } = await supabase.auth.getUser();

const { error: insertError } = await supabase
  .from('files')
  .insert([
    {
      class_id: classId,
      teacher_id: user.user?.id,   // <-- ADD THIS
      title: uploadTitle,
      file_type: uploadType,
      file_url: urlData.publicUrl,
      file_name: uploadFile.name,
      file_size: uploadFile.size,
      mime_type: uploadFile.type,
      expires_at: expiresAt.toISOString(),
    },
  ]);

  console.log("Insert error:", insertError);

  if (insertError) {
  console.log("INSERT ERROR");
  console.log(insertError);
  console.log(insertError.message);
  console.log(insertError.details);
  console.log(insertError.hint);
    setUploading(false);
    return;
  }

  setShowUpload(false);
  setUploadTitle('');
  setUploadFile(null);

  await fetchData();

  setUploading(false);
};

  const deleteFile = async (id: string) => {
    if (!confirm('Delete this file?')) return;
    await supabase.from('files').delete().eq('id', id);
    fetchData();
  };

  const recordView = async (fileId: string) => {
    const existing = fileViews.find(v => v.file_id === fileId && v.student_id === userId);
    if (!existing) {
      await supabase.from('file_views').insert({ file_id: fileId, student_id: userId });
    } else if (!existing.viewed_at) {
      await supabase.from('file_views').update({ viewed_at: new Date().toISOString() }).eq('id', existing.id);
    }
  };

  const recordDownload = async (fileId: string) => {
    const existing = fileViews.find(v => v.file_id === fileId && v.student_id === userId);
    if (!existing) {
      await supabase.from('file_views').insert({ file_id: fileId, student_id: userId, viewed_at: new Date().toISOString(), downloaded_at: new Date().toISOString() });
    } else {
      await supabase.from('file_views').update({ downloaded_at: new Date().toISOString() }).eq('id', existing.id);
    }
  };

  const handleSubmitWork = async (fileId: string, file: File) => {
    const fileExt = file.name.split('.').pop();
    const filePath = `submissions/${classId}/${fileId}/${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('class-files')
      .upload(filePath, file);
    if (uploadError) {
      console.error(uploadError);
      return;
    }

    const { data: urlData } = supabase.storage.from('class-files').getPublicUrl(filePath);

    const { error: insertError } = await supabase.from('submissions').insert({
      file_id: fileId,
      file_url: urlData.publicUrl,
      file_name: file.name,
    });

    if (insertError) {
      console.error(insertError);
    } else {
      fetchData();
    }
  };

  const assignGrade = async (submissionId: string, grade: string) => {
    const { error } = await supabase
      .from('submissions')
      .update({ grade, graded_at: new Date().toISOString() })
      .eq('id', submissionId);
    if (!error) {
      setGradingSubmission(null);
      setSelectedGrade('');
      fetchData();
    }
  };

  const isExpired = (expiresAt: string) => new Date() > new Date(expiresAt);

  const getFileViewData = (fileId: string) => {
    const views = fileViews.filter(v => v.file_id === fileId);
    const viewCount = views.filter(v => v.viewed_at).length;
    const downloadCount = views.filter(v => v.downloaded_at).length;
    return { viewCount, downloadCount };
  };

  const getStudentFileData = (fileId: string, studentId: string) => {
    const view = fileViews.find(v => v.file_id === fileId && v.student_id === studentId);
    return {
      viewed: !!view?.viewed_at,
      downloaded: !!view?.downloaded_at,
    };
  };

  const getSubmissionForFile = (fileId: string, studentId: string) => {
    return submissions.find(s => s.file_id === fileId && s.student_id === studentId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">{className}</h1>
                  <p className="text-xs text-gray-500 capitalize">{role} Dashboard</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-8 w-fit">
          {['files', 'students', 'submissions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-5 py-2 rounded-lg font-medium text-sm transition-all capitalize ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Files Tab */}
        {activeTab === 'files' && (
          <div>
            {role === 'teacher' && (
              <div className="flex justify-end mb-6">
                <button
                  onClick={() => setShowUpload(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <Upload className="w-5 h-5" />
                  Upload File
                </button>
              </div>
            )}

            {files.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No files yet</h3>
                <p className="text-gray-600">Files shared by the teacher will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {files.map((file) => {
                  const expired = isExpired(file.expires_at);
                  const FileIcon = getFileIcon(file.mime_type);
                  const TypeIcon = FILE_TYPE_ICONS[file.file_type] || FileText;
                  const { viewCount, downloadCount } = getFileViewData(file.id);
                  const myView = userId ? getStudentFileData(file.id, userId) : null;

                  return (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`bg-white rounded-xl border ${expired ? 'border-gray-200 opacity-60' : 'border-gray-200'} p-5`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${FILE_TYPE_COLORS[file.file_type] || 'bg-gray-50'}`}>
                          <TypeIcon className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{file.title}</h3>
                            <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600 capitalize">
                              {file.file_type}
                            </span>
                            {expired && (
                              <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-600 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                Expired
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
                            <span className="flex items-center gap-1">
                              <FileIcon className="w-3.5 h-3.5" />
                              {file.file_name}
                            </span>
                            <span>{formatSize(file.file_size)}</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              Expires {new Date(file.expires_at).toLocaleDateString()}
                            </span>
                          </div>

                          {/* Teacher view: stats */}
                          {role === 'teacher' && (
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                              <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                {viewCount} viewed
                              </span>
                              <span className="flex items-center gap-1">
                                <Download className="w-4 h-4" />
                                {downloadCount} downloaded
                              </span>
                            </div>
                          )}

                          {/* Student view: status */}
                          {role === 'student' && myView && (
                            <div className="flex items-center gap-3 mb-3">
                              <span className={`flex items-center gap-1 text-sm ${myView.viewed ? 'text-green-600' : 'text-gray-400'}`}>
                                <Eye className="w-4 h-4" />
                                {myView.viewed ? 'Viewed' : 'Not viewed'}
                              </span>
                              <span className={`flex items-center gap-1 text-sm ${myView.downloaded ? 'text-green-600' : 'text-gray-400'}`}>
                                <Download className="w-4 h-4" />
                                {myView.downloaded ? 'Downloaded' : 'Not downloaded'}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <a
                              href={file.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                if (role === 'student') recordView(file.id);
                              }}
                              className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                              View
                            </a>
                            <a
                              href={file.file_url}
                              download={file.file_name}
                              onClick={() => {
                                if (role === 'student') recordDownload(file.id);
                              }}
                              className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              Download
                            </a>
                            {role === 'teacher' && (
                              <button
                                onClick={() => deleteFile(file.id)}
                                className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            )}
                            {role === 'student' && !expired && (
                              <label className="flex items-center gap-1.5 px-4 py-2 border border-blue-200 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors cursor-pointer">
                                <Upload className="w-4 h-4" />
                                Submit Work
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleSubmitWork(file.id, f);
                                  }}
                                />
                              </label>
                            )}
                            {role === 'student' && (
                              <span className="text-sm text-gray-500">
                                {(() => {
                                  const sub = getSubmissionForFile(file.id, userId!);
                                  if (sub) {
                                    return (
                                      <span className="flex items-center gap-1 text-green-600">
                                        <CheckCircle className="w-4 h-4" />
                                        Submitted{sub.grade ? ` - Grade: ${sub.grade}` : ''}
                                      </span>
                                    );
                                  }
                                  return null;
                                })()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && role === 'teacher' && (
          <div>
            <div className="mb-6 bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Activity</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-2 font-medium text-gray-600">Student</th>
                      {files.map(f => (
                        <th key={f.id} className="text-center py-3 px-2 font-medium text-gray-600">
                          <div className="max-w-[100px] truncate">{f.title}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b border-gray-50">
                        <td className="py-3 px-2">
                          <div className="font-medium text-gray-900">{student.full_name}</div>
                          <div className="text-xs text-gray-500">{student.email}</div>
                        </td>
                        {files.map((f) => {
                          const data = getStudentFileData(f.id, student.student_id);
                          return (
                            <td key={f.id} className="py-3 px-2 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className={`text-xs ${data.viewed ? 'text-green-600' : 'text-gray-300'}`}>
                                  <Eye className="w-4 h-4 mx-auto" />
                                </span>
                                <span className={`text-xs ${data.downloaded ? 'text-green-600' : 'text-gray-300'}`}>
                                  <Download className="w-4 h-4 mx-auto" />
                                </span>
                                {(() => {
                                  const sub = getSubmissionForFile(f.id, student.student_id);
                                  if (sub) {
                                    return (
                                      <span className="text-xs font-medium text-blue-600">
                                        {sub.grade || 'Pending'}
                                      </span>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'students' && role === 'student' && (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900">Student list</h3>
            <p className="text-gray-600 mt-2">Only teachers can view the full student list</p>
          </div>
        )}

        {/* Submissions Tab */}
        {activeTab === 'submissions' && (
          <div>
            {submissions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No submissions yet</h3>
                <p className="text-gray-600">Student submissions will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub) => (
                  <motion.div
                    key={sub.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl border border-gray-200 p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">{sub.full_name}</h3>
                          <span className="text-sm text-gray-500">
                            submitted {new Date(sub.submitted_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <FileText className="w-4 h-4" />
                          <span>{sub.file_name}</span>
                        </div>
                        <div className="mt-2">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                            sub.grade
                              ? sub.grade === 'A*' || sub.grade === 'A+' || sub.grade === 'A'
                                ? 'bg-green-100 text-green-700'
                                : sub.grade === 'U'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            <Star className="w-3.5 h-3.5" />
                            {sub.grade || 'Not graded'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={sub.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                        >
                          View
                        </a>
                        {role === 'teacher' && (
                          <button
                            onClick={() => {
                              setGradingSubmission(sub);
                              setSelectedGrade(sub.grade || '');
                            }}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                          >
                            {sub.grade ? 'Change Grade' : 'Grade'}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && role === 'teacher' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Upload File</h2>
                <button onClick={() => setShowUpload(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g., Chapter 3 Notes"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['notes', 'exam', 'homework'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setUploadType(t)}
                        className={`py-2 rounded-lg border-2 text-sm font-medium capitalize transition-all ${
                          uploadType === t
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Link Expiration</label>
                  <select
                    value={uploadDuration}
                    onChange={(e) => setUploadDuration(Number(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value={1}>1 minute</option>
                    <option value={5}>5 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={360}>6 hours</option>
                    <option value={720}>12 hours</option>
                    <option value={1440}>1 day</option>
                    <option value={4320}>3 days</option>
                    <option value={10080}>7 days</option>
                    <option value={20160}>14 days</option>
                    <option value={43200}>30 days</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      {uploadFile ? uploadFile.name : 'Click to select a file'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {uploadFile ? formatSize(uploadFile.size) : 'Any file type supported'}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowUpload(false)}
                    className="flex-1 py-2.5 border border-gray-200 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading || !uploadFile}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grade Modal */}
      <AnimatePresence>
        {gradingSubmission && role === 'teacher' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Assign Grade</h2>
                <button onClick={() => setGradingSubmission(null)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Student: {gradingSubmission.full_name}</p>
                <p className="text-sm text-gray-600">File: {gradingSubmission.file_name}</p>
              </div>
              <div className="grid grid-cols-4 gap-2 mb-6">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGrade(g)}
                    className={`py-2 rounded-lg font-medium text-sm transition-all ${
                      selectedGrade === g
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setGradingSubmission(null)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => assignGrade(gradingSubmission.id, selectedGrade)}
                  disabled={!selectedGrade}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  Save Grade
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
