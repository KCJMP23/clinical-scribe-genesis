
import { Layout } from "@/components/layout/Layout";
import ProfileForm from "@/components/profile/ProfileForm";

const Profile = () => {
  return (
    <Layout>
      <div className="container py-6 md:py-10">
        <h1 className="text-2xl font-bold mb-6">Your Profile</h1>
        <ProfileForm />
      </div>
    </Layout>
  );
};

export default Profile;
