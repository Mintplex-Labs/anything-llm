import Admin from "@/models/admin";
import showToast from "@/utils/toast";
import { useModal } from "@/hooks/useModal";
import Modal from "@/components/lib/Modal";
import { PERMISSION_DETAILS } from "@/utils/permissions";
import RoleModal from "../RoleModal";

const ROW_CLASS =
  "bg-transparent text-white text-opacity-80 text-xs font-medium border-b border-white/10 h-10";

export function BuiltInRoleRow({ role }) {
  return (
    <tr className={ROW_CLASS}>
      <th scope="row" className="px-6 whitespace-nowrap">
        {role.label}
      </th>
      <td className="px-6 py-2">{role.summary}</td>
      <td className="px-6"></td>
      <td className="px-6 text-theme-text-secondary">Built-in</td>
    </tr>
  );
}

export default function RoleRow({ role, onChange }) {
  const { isOpen, openModal, closeModal } = useModal();
  const titles = PERMISSION_DETAILS.filter(({ permission }) =>
    role.permissions.includes(permission)
  ).map(({ title }) => title);

  const handleDelete = async () => {
    const usersNote =
      role.userCount > 0
        ? `\n${role.userCount} user(s) with this role will become default users.`
        : "";
    if (
      !window.confirm(
        `Are you sure you want to delete the role ${role.label}?${usersNote}\n\nThis action is irreversible.`
      )
    )
      return false;
    const { success, error } = await Admin.deleteRole(role.id);
    if (!success) return showToast(error, "error", { clear: true });
    showToast("Role deleted.", "success", { clear: true });
    onChange();
  };

  return (
    <>
      <tr className={ROW_CLASS}>
        <th scope="row" className="px-6 whitespace-nowrap">
          {role.label}
        </th>
        <td className="px-6 py-2">
          {titles.length > 0
            ? titles.join(", ")
            : "No extra permissions. Same as the default role."}
        </td>
        <td className="px-6">{role.userCount}</td>
        <td className="px-6 flex items-center gap-x-6 h-full mt-2">
          <button
            onClick={openModal}
            className="text-xs font-medium text-white/80 light:text-black/80 rounded-lg hover:text-white hover:light:text-gray-500 px-2 py-1 hover:bg-white hover:bg-opacity-10"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="text-xs font-medium text-white/80 light:text-black/80 hover:light:text-red-500 hover:text-red-300 rounded-lg px-2 py-1 hover:bg-white hover:light:bg-red-50 hover:bg-opacity-10"
          >
            Delete
          </button>
        </td>
      </tr>
      <Modal isOpen={isOpen} onClose={closeModal}>
        <RoleModal role={role} closeModal={closeModal} onSaved={onChange} />
      </Modal>
    </>
  );
}
