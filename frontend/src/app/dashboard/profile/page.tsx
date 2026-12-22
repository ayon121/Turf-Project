import { getProfile } from "@/actions/auth/getProfile";
import { roleLabel } from "@/lib/roles";
import ProfileForm from "./ProfileForm";
import SignInMethods from "./SignInMethods";

// Shared by all roles. Updates go to PATCH /user/me, so a user can only ever edit their own profile.
export default async function ProfilePage() {
  const user = await getProfile();
  if (!user) return null; // the dashboard layout already redirects in this case

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">My profile</h1>
        <p className="text-sm text-gray-600">
          {user.email} · {roleLabel[user.role]}
        </p>
      </div>
      <ProfileForm user={user} />
      <SignInMethods user={user} />
    </div>
  );
}
