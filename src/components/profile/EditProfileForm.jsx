import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useModal } from "../modal/ModalContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { UserRound, Camera, Trash2, Save } from "lucide-react";

export default function EditProfileForm() {
  const { user, updateProfile } = useAuth();
  const { closeModal } = useModal();
  const { showToast } = useToast();

  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || "");
  const [username, setUsername] = useState(user?.username || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [saving, setSaving] = useState(false);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast({
        type: "error",
        title: "Invalid File",
        message: "Please select an image.",
      });
      return;
    }

    if (file.size > 1024 * 1024) {
      showToast({
        type: "warning",
        title: "Image Too Large",
        message: "Please choose an image smaller than 1 MB.",
      });
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setAvatar(reader.result);
    };

    reader.onerror = () => {
      showToast({
        type: "error",
        title: "Upload Failed",
        message: "Could not read the selected image.",
      });
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    try {
      setSaving(true);

      updateProfile({
        name,
        username,
        avatar,
      });

      showToast({
        type: "success",
        title: "Profile Updated",
        message: "Your profile has been updated successfully.",
      });

      closeModal();
    } catch (error) {
      showToast({
        type: "error",
        title: "Update Failed",
        message: error.message || "Something went wrong.",
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-gold/50 focus:bg-white/[0.06]";

  return (
    <form onSubmit={handleSubmit} className="relative space-y-6 p-6 sm:p-8">
      {/* Avatar */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border-2 border-gold/40 bg-zinc-900">
          {avatar ? (
            <img
              src={avatar}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound size={48} className="text-gold" />
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold hover:text-black"
          >
            <Camera size={15} />
            Change Photo
          </button>

          {avatar && (
            <button
              type="button"
              onClick={() => setAvatar("")}
              className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
            >
              <Trash2 size={15} />
              Remove
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />

        <p className="text-[11px] text-zinc-500">
          JPG, PNG or WebP · Maximum 1 MB
        </p>
      </div>

      {/* Display Name */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Display Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          maxLength={40}
          required
          className={inputClass}
        />
      </div>

      {/* Username */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="your_username"
          maxLength={20}
          required
          className={inputClass}
        />
        <p className="mt-2 text-[11px] text-zinc-600">
          3–20 characters · Letters, numbers, dots and underscores
        </p>
      </div>

      {/* Email - Read Only */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Email Address
        </label>
        <input
          type="email"
          value={user?.email || ""}
          readOnly
          className={`${inputClass} cursor-not-allowed text-zinc-500`}
        />
        <p className="mt-2 text-[11px] text-zinc-600">
          Email address cannot be changed here.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={closeModal}
          className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
