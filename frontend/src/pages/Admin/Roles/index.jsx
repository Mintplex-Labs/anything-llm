import { useEffect, useState } from "react";
import Sidebar from "@/components/SettingsSidebar";
import { isMobile } from "react-device-detect";
import * as Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { ShieldPlus } from "@phosphor-icons/react";
import Admin from "@/models/admin";
import { useModal } from "@/hooks/useModal";
import Modal from "@/components/lib/Modal";
import CTAButton from "@/components/lib/CTAButton";
import RoleRow, { BuiltInRoleRow } from "./RoleRow";
import RoleModal from "./RoleModal";

const BUILT_IN_SUMMARIES = [
  {
    label: "Administrator",
    summary: "Can see and do everything across the system.",
  },
  {
    label: "Manager",
    summary:
      "Holds every workspace and user permission. Cannot modify LLM, vectorDB, embedding, or other connections.",
  },
  {
    label: "Default",
    summary:
      "Can only send chats, with file attachments, in workspaces they are added to.",
  },
];

export default function AdminRoles() {
  const { isOpen, openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState([]);

  async function fetchRoles() {
    setRoles(await Admin.roles());
    setLoading(false);
  }

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-zinc-950 light:bg-slate-50 flex">
      <Sidebar />
      <div
        style={{ height: isMobile ? "100%" : "calc(100% - 32px)" }}
        className="relative md:ml-[2px] md:mr-[16px] md:my-[16px] md:rounded-[16px] bg-zinc-900 light:bg-white w-full h-full overflow-y-scroll p-4 md:p-0"
      >
        <div className="flex flex-col w-full px-1 md:pl-6 md:pr-[50px] md:py-6 py-16">
          <div className="w-full flex flex-col gap-y-1 pb-6 border-white/10 border-b-2">
            <div className="items-center flex gap-x-4">
              <p className="text-lg leading-6 font-bold text-theme-text-primary">
                Roles
              </p>
            </div>
            <p className="text-xs leading-[18px] font-base text-theme-text-secondary">
              Every user has one role. The built-in roles cannot be changed. A
              custom role can chat in the workspaces its users are added to,
              plus the permissions you pick. Only administrators can manage
              roles. Deleting a custom role moves its users back to the default
              role.
            </p>
          </div>
          <div className="w-full justify-end flex">
            <CTAButton
              onClick={openModal}
              className="mt-3 mr-0 mb-4 md:-mb-6 z-10"
            >
              <ShieldPlus className="h-4 w-4" weight="bold" /> New role
            </CTAButton>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <Skeleton.default
                height="80vh"
                width="100%"
                highlightColor="var(--theme-bg-primary)"
                baseColor="var(--theme-bg-secondary)"
                count={1}
                className="w-full p-4 rounded-b-2xl rounded-tr-2xl rounded-tl-sm mt-8"
                containerClassName="flex w-full"
              />
            ) : (
              <table className="w-full text-xs text-left rounded-lg min-w-[640px] border-spacing-0">
                <thead className="text-theme-text-secondary text-xs leading-[18px] font-bold uppercase border-white/10 border-b">
                  <tr>
                    <th scope="col" className="px-6 py-3 rounded-tl-lg">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Permissions
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Users
                    </th>
                    <th scope="col" className="px-6 py-3 rounded-tr-lg">
                      {" "}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {BUILT_IN_SUMMARIES.map((role) => (
                    <BuiltInRoleRow key={role.label} role={role} />
                  ))}
                  {roles.map((role) => (
                    <RoleRow key={role.id} role={role} onChange={fetchRoles} />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <Modal isOpen={isOpen} onClose={closeModal}>
          <RoleModal closeModal={closeModal} onSaved={fetchRoles} />
        </Modal>
      </div>
    </div>
  );
}
