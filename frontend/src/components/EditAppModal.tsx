import { useState, useEffect } from 'react';
import { useEditApp } from '../hooks/useQueries';
import { ExternalBlob, type PublicApp } from '../backend';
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
import { Image as ImageIcon, FileArchive } from 'lucide-react';

interface EditAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  app: PublicApp;
}

export default function EditAppModal({ isOpen, onClose, app }: EditAppModalProps) {
  const [name, setName] = useState(app.name);
  const [description, setDescription] = useState(app.description);
  const [price, setPrice] = useState(app.price.toString());
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { mutate: editApp, isPending } = useEditApp();

  useEffect(() => {
    setName(app.name);
    setDescription(app.description);
    setPrice(app.price.toString());
    setImagePreview(app.image.getDirectURL());
  }, [app]);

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

    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue < 0) {
      return;
    }

    try {
      setUploadProgress(0);

      // Use existing image if no new one selected
      let imageBlob = app.image;
      if (imageFile) {
        const imageBuffer = await imageFile.arrayBuffer();
        const imageBytes = new Uint8Array(imageBuffer);
        imageBlob = ExternalBlob.fromBytes(imageBytes).withUploadProgress((percentage) => {
          setUploadProgress(percentage * 0.5);
        });
      }

      // Use existing APK if no new one selected
      let apkBlob = app.apkFile;
      if (apkFile) {
        const apkBuffer = await apkFile.arrayBuffer();
        const apkBytes = new Uint8Array(apkBuffer);
        apkBlob = ExternalBlob.fromBytes(apkBytes).withUploadProgress((percentage) => {
          setUploadProgress(50 + percentage * 0.5);
        });
      }

      editApp(
        {
          id: app.id,
          appInput: {
            name: name.trim(),
            description: description.trim(),
            image: imageBlob,
            apkFile: apkBlob,
            price: priceValue,
          },
        },
        {
          onSuccess: () => {
            setImageFile(null);
            setApkFile(null);
            setUploadProgress(0);
            onClose();
          },
        }
      );
    } catch (error) {
      console.error('Update error:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit App</DialogTitle>
          <DialogDescription>
            Update the application details. Leave files unchanged if you don't want to replace them.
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
            <Label htmlFor="image">App Icon/Screenshot (optional)</Label>
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById('image')?.click()}
              >
                <ImageIcon className="mr-2 h-4 w-4" />
                {imageFile ? imageFile.name : 'Change Image'}
              </Button>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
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
            <Label htmlFor="apk">APK File (optional)</Label>
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById('apk')?.click()}
              >
                <FileArchive className="mr-2 h-4 w-4" />
                {apkFile ? apkFile.name : 'Change APK File'}
              </Button>
              <input
                id="apk"
                type="file"
                accept=".apk"
                onChange={handleApkChange}
                className="hidden"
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
                Updating... {Math.round(uploadProgress)}%
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !name || !description || !price} className="flex-1">
              {isPending ? 'Updating...' : 'Update App'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
