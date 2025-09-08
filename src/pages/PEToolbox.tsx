import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Download, 
  Eye, 
  Search, 
  Plus, 
  Calendar,
  Clipboard,
  BarChart3,
  BookOpen,
  Heart,
  Library,
  ArrowLeft,
  Upload,
  Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Document {
  id: string;
  name: string;
  description: string;
  category: string;
  fileName: string;
  uploadDate: string;
  isDefault: boolean;
}

const categories = [
  { value: "evaluation", label: "تقييم", icon: BarChart3, color: "bg-blue-100 text-blue-800" },
  { value: "planning", label: "تخطيط", icon: Calendar, color: "bg-green-100 text-green-800" },
  { value: "references", label: "مراجع", icon: BookOpen, color: "bg-purple-100 text-purple-800" },
  { value: "safety", label: "الأمان", icon: Heart, color: "bg-red-100 text-red-800" },
  { value: "other", label: "أخرى", icon: FileText, color: "bg-gray-100 text-gray-800" }
];

const defaultDocuments: Document[] = [
  {
    id: "1",
    name: "إشعار بحادث مدرسي",
    description: "نموذج إشعار بحادث مدرسي للتلاميذ أثناء حصة التربية البدنية",
    category: "safety",
    fileName: "accident_notification.pdf",
    uploadDate: "2024-01-01",
    isDefault: true
  },
  {
    id: "2", 
    name: "جدول الاعفاء",
    description: "جدول إعفاء التلاميذ من حصص التربية البدنية والرياضية",
    category: "planning",
    fileName: "exemption_table.pdf",
    uploadDate: "2024-01-01",
    isDefault: true
  },
  {
    id: "3",
    name: "شبكة تقويم الكفاءة الختامية",
    description: "شبكة تقويم الكفاءة الختامية للسنة الخامسة ابتدائي",
    category: "evaluation", 
    fileName: "final_competency_evaluation.pdf",
    uploadDate: "2024-01-01",
    isDefault: true
  },
  {
    id: "4",
    name: "شبكة تقييم المكتسبات 01",
    description: "شبكة تقييم المكتسبات القبلية للتلاميذ - النموذج الأول",
    category: "evaluation",
    fileName: "learning_evaluation_01.pdf", 
    uploadDate: "2024-01-01",
    isDefault: true
  },
  {
    id: "5",
    name: "شبكة تقييم المكتسبات 02",
    description: "شبكة تقييم المكتسبات البعدية للتلاميذ - النموذج الثاني",
    category: "evaluation",
    fileName: "learning_evaluation_02.pdf",
    uploadDate: "2024-01-01",
    isDefault: true
  },
  {
    id: "6",
    name: "طلب وسائل",
    description: "نموذج طلب الوسائل والأدوات الرياضية للمدرسة",
    category: "planning",
    fileName: "equipment_request.pdf",
    uploadDate: "2024-01-01", 
    isDefault: true
  },
  {
    id: "7",
    name: "نموذج مذكرة",
    description: "نموذج مذكرة تحضير دروس التربية البدنية والرياضية",
    category: "planning",
    fileName: "lesson_memo_template.pdf",
    uploadDate: "2024-01-01", 
    isDefault: true
  }
];

const PEToolbox = () => {
  const [documents, setDocuments] = useState<Document[]>(defaultDocuments);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newDocument, setNewDocument] = useState({
    name: "",
    description: "",
    category: "other",
    file: null as File | null
  });

  useEffect(() => {
    const savedDocuments = localStorage.getItem('pe-documents');
    if (savedDocuments) {
      const parsed = JSON.parse(savedDocuments);
      // Merge with default documents
      const customDocs = parsed.filter((doc: Document) => !doc.isDefault);
      setDocuments([...defaultDocuments, ...customDocs]);
    }
  }, []);

  const saveDocuments = (docs: Document[]) => {
    const customDocs = docs.filter(doc => !doc.isDefault);
    localStorage.setItem('pe-documents', JSON.stringify(customDocs));
  };

  const filteredDocuments = documents
    .filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name, 'ar');
        case "date":
          return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
        case "category":
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

  const getCategoryInfo = (categoryValue: string) => {
    return categories.find(cat => cat.value === categoryValue) || categories[4];
  };

  const handleFileUpload = () => {
    if (!newDocument.name || !newDocument.description || !newDocument.file) {
      toast("يرجى ملء جميع الحقول واختيار ملف");
      return;
    }

    const newDoc: Document = {
      id: Date.now().toString(),
      name: newDocument.name,
      description: newDocument.description,
      category: newDocument.category,
      fileName: newDocument.file.name,
      uploadDate: new Date().toISOString().split('T')[0],
      isDefault: false
    };

    const updatedDocs = [...documents, newDoc];
    setDocuments(updatedDocs);
    saveDocuments(updatedDocs);

    // Reset form
    setNewDocument({
      name: "",
      description: "",
      category: "other",
      file: null
    });
    setIsAddDialogOpen(false);
    toast("تم إضافة الملف بنجاح");
  };

  const getDocumentUrl = (doc: Document) => {
    const urls: Record<string, string> = {
      "إشعار بحادث مدرسي": "https://drive.google.com/file/d/1wxAvAnYeOkkhEOaH67O7oXiqa9mwjaAE/view?usp=sharing",
      "جدول الاعفاء": "https://drive.google.com/file/d/1CtZVTMuAKYzPTb1L8Ubz_v0oLw_BDjqr/view?usp=sharing",
      "شبكة تقويم الكفاءة الختامية": "https://drive.google.com/file/d/1mxuBJbJ7k5vbfVQIU6kMGRmn0Ezr0FMl/view?usp=sharing",
      "شبكة تقييم المكتسبات 01": "https://drive.google.com/file/d/1rlc7hxVM--KIPmLS3oaVKwwVgf5k5aTQ/view?usp=sharing",
      "شبكة تقييم المكتسبات 02": "https://drive.google.com/file/d/1o62vJ3u6e1zUtYZHriOV1Dmh7Tdjz5l_/view?usp=sharing",
      "طلب وسائل": "https://drive.google.com/file/d/1eh-mUnoiyb-J_7yhW4LPnsRP3aU84dDB/view?usp=sharing",
      "نموذج مذكرة": "https://drive.google.com/file/d/1Qm15fjx4NTqTS2mVN2yU3W26d4gFSqXv/view?usp=sharing"
    };
    return urls[doc.name] || "";
  };

  const handleDownload = (doc: Document) => {
    if (doc.isDefault) {
      const url = getDocumentUrl(doc);
      if (url) {
        // Convert Google Drive view link to download link
        const downloadUrl = url.replace('/view?usp=sharing', '/export?format=pdf&download=1');
        window.open(downloadUrl, '_blank');
        toast(`تم تحميل: ${doc.name}`);
      } else {
        toast(`رابط التحميل غير متاح: ${doc.name}`);
      }
    } else {
      // For custom uploads, would handle actual file download
      toast(`تحميل: ${doc.name}`);
    }
  };

  const handlePreview = (doc: Document) => {
    if (doc.isDefault) {
      const url = getDocumentUrl(doc);
      if (url) {
        window.open(url, '_blank');
        toast(`معاينة: ${doc.name}`);
      } else {
        toast(`رابط المعاينة غير متاح: ${doc.name}`);
      }
    } else {
      toast(`معاينة: ${doc.name}`);
    }
  };

  const handleDelete = (documentId: string) => {
    const doc = documents.find(d => d.id === documentId);
    if (doc?.isDefault) {
      toast("لا يمكن حذف الملفات الافتراضية");
      return;
    }

    const updatedDocs = documents.filter(d => d.id !== documentId);
    setDocuments(updatedDocs);
    saveDocuments(updatedDocs);
    toast("تم حذف الملف");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <Link to="/">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="h-4 w-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
              <CardTitle className="text-2xl md:text-3xl font-bold flex items-center gap-3">
                <Library className="h-8 w-8" />
                حقيبة أستاذ التربية البدنية والرياضية
              </CardTitle>
              <div className="w-32" />
            </div>
            <p className="text-indigo-100 mt-2">مكتبة رقمية شاملة لجميع وثائق ومراجع أستاذ التربية البدنية</p>
          </CardHeader>
        </Card>

        {/* Controls */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="البحث في الملفات..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10"
                  />
                </div>

                {/* Category Filter */}
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="فلترة حسب الفئة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الفئات</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="ترتيب حسب" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">الاسم</SelectItem>
                    <SelectItem value="date">تاريخ الإضافة</SelectItem>
                    <SelectItem value="category">الفئة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Add New File */}
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 ml-2" />
                    إضافة ملف جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md" dir="rtl">
                  <DialogHeader>
                    <DialogTitle>إضافة ملف جديد</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="fileName">اسم الملف</Label>
                      <Input
                        id="fileName"
                        value={newDocument.name}
                        onChange={(e) => setNewDocument({...newDocument, name: e.target.value})}
                        placeholder="أدخل اسم الملف"
                      />
                    </div>
                    <div>
                      <Label htmlFor="fileDescription">الوصف</Label>
                      <Textarea
                        id="fileDescription"
                        value={newDocument.description}
                        onChange={(e) => setNewDocument({...newDocument, description: e.target.value})}
                        placeholder="وصف مختصر للملف"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="fileCategory">الفئة</Label>
                      <Select value={newDocument.category} onValueChange={(value) => setNewDocument({...newDocument, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(category => (
                            <SelectItem key={category.value} value={category.value}>
                              {category.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="fileUpload">الملف</Label>
                      <Input
                        id="fileUpload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setNewDocument({...newDocument, file: e.target.files?.[0] || null})}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleFileUpload} className="flex-1">
                        <Upload className="h-4 w-4 ml-2" />
                        إضافة
                      </Button>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                        إلغاء
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((document) => {
            const categoryInfo = getCategoryInfo(document.category);
            const CategoryIcon = categoryInfo.icon;

            return (
              <Card key={document.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <CategoryIcon className="h-6 w-6 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg font-semibold truncate">
                          {document.name}
                        </CardTitle>
                        <Badge className={`${categoryInfo.color} text-xs mt-1`}>
                          {categoryInfo.label}
                        </Badge>
                      </div>
                    </div>
                    {!document.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(document.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {document.description}
                  </p>
                  
                  <div className="text-xs text-gray-400 flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    تاريخ الإضافة: {new Date(document.uploadDate).toLocaleDateString('ar')}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handlePreview(document)}
                      variant="outline" 
                      className="flex-1"
                    >
                      <Eye className="h-4 w-4 ml-2" />
                      معاينة
                    </Button>
                    <Button 
                      onClick={() => handleDownload(document)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <Download className="h-4 w-4 ml-2" />
                      تحميل
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredDocuments.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                لا توجد ملفات مطابقة
              </h3>
              <p className="text-gray-500">
                جرب تعديل معايير البحث أو إضافة ملف جديد
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PEToolbox;