import { FormField } from "../common/FormField";

interface IssueFieldValues {
  repoId: string;
  issueId: string;
}

interface IssueFieldsProps<T extends IssueFieldValues> {
  values: T;
  amountKey: keyof T;
  amountLabel: string;
  onChange: (values: T) => void;
}

export function IssueFields<T extends IssueFieldValues>({
  values,
  amountKey,
  amountLabel,
  onChange,
}: IssueFieldsProps<T>) {
  return (
    <>
      <FormField
        label="Repo ID"
        value={values.repoId}
        onChange={(event) =>
          onChange({ ...values, repoId: event.target.value } as T)
        }
      />
      <FormField
        label="Issue ID"
        value={values.issueId}
        onChange={(event) =>
          onChange({ ...values, issueId: event.target.value } as T)
        }
      />
      <FormField
        label={amountLabel}
        value={values[amountKey] as string}
        onChange={(event) =>
          onChange({ ...values, [amountKey]: event.target.value } as T)
        }
      />
    </>
  );
}
