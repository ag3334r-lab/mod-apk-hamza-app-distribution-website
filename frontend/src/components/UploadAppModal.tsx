import { useState } from 'react';
import { useAddApp } from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, Image as ImageIcon, FileArchive } from 'lucide-react';

interface UploadAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UploadAppModal({ isOpen, onClose }: UploadAppModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { mutate: addApp, isPending } = useAddApp();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setApkFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || !apkFile) return;

    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue < 0) {
      return;
    }

    try {
      setUploadProgress(0);

      // Read image file
      const imageBuffer = await imageFile.arrayBuffer();
      const imageBytes = new Uint8Array(imageBuffer);
      const imageBlob = ExternalBlob.fromBytes(imageBytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage * 0.5); // First 50% for image
      });

      // Read APK file
      const apkBuffer = await apkFile.arrayBuffer();
      const apkBytes = new Uint8Array(apkBuffer);
      const apkBlob = ExternalBlob.fromBytes(apkBytes).withUploadProgress((percentage) => {
        setUploadProgress(50 + percentage * 0.5); // Next 50% for APK
      });

      addApp(
        {
          name: name.trim(),
          description: description.trim(),
          image: imageBlob,
          apkFile: apkBlob,
          price: priceValue,
        },
        {
          onSuccess: () => {
            setName('');
            setDescription('');
            setPrice('');
            setImageFile(null);
            setApkFile(null);
            setImagePreview(null);
            setUploadProgress(0);
            onClose();
          },
        }
      );
    } catch (error) {
      console.error('Upload error:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload New App</DialogTitle>
          <DialogDescription>
            Add a new application to the store. Fill in all the details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">App Name (Urdu)</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ایپ کا نام"
              required
              dir="auto"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Urdu)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ایپ کی تفصیل یہاں لکھیں..."
              rows={4}
              required
              dir="auto"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (PKR)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              required
            />
            <p className="text-xs text-muted-foreground">Enter price in Pakistani Rupees</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">App Icon/Screenshot</Label>
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById('image')?.click()}
              >
                <ImageIcon className="mr-2 h-4 w-4" />
                {imageFile ? imageFile.name : 'Choose Image'}
              </Button>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                required
              />
            </div>
            {imagePreview && (
              <div className="mt-2 flex justify-center">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-32 w-32 rounded-lg object-cover border"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="apk">APK File</Label>
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById('apk')?.click()}
              >
                <FileArchive className="mr-2 h-4 w-4" />
                {apkFile ? apkFile.name : 'Choose APK File'}
              </Button>
              <input
                id="apk"
                type="file"
                accept=".apk"
                onChange={handleApkChange}
                className="hidden"
                required
              />
            </div>
            {apkFile && (
              <p className="text-sm text-muted-foreground">
                Size: {(apkFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}
          </div>

          {isPending && uploadProgress > 0 && (
            <div className="space-y-2">
              <Progress value={uploadProgress} />
              <p className="text-sm text-center text-muted-foreground">
                Uploading... {Math.round(uploadProgress)}%
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || !name || !description || !price || !imageFile || !apkFile}
              className="flex-1"
            >
              {isPending ? 'Uploading...' : 'Upload App'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
