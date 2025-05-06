
import { Layout } from "@/components/layout/Layout";
import ProfileForm from "@/components/profile/ProfileForm";

const Profile = () => {
  return (
    <Layout>
      <div className="container py-4 px-4 md:py-10 max-w-screen-lg mx-auto">
        <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Your Profile</h1>
        <ProfileForm />
      </div>
    </Layout>
  );
};

export default Profile;
