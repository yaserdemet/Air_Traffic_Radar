import { Button } from "@/components/ui/button";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { AirportCombobox } from "./AirportCombobox";
import type { FormInputs } from "./types";

// Elle girişte yarım kod kotadan istek harcamasın.
const ICAO = { value: /^[A-Z]{4}$/, message: "4 harfli ICAO kodu girin" };

interface SearchFormProps {
  isLoading: boolean;
  control: Control<FormInputs>;
  errors: FieldErrors<FormInputs>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
}

export function SearchForm({ isLoading, control, errors, onSubmit }: SearchFormProps) {
  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1">
          <Controller
            name="from"
            control={control}
            rules={{ required: "Kalkış havaalanı gerekli", pattern: ICAO, deps: ["to"] }}
            render={({ field }) => (
              <AirportCombobox
                label="Kalkış"
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                disabled={isLoading}
              />
            )}
          />
        </div>
        <div className="min-w-0 flex-1">
          <Controller
            name="to"
            control={control}
            rules={{
              required: "Varış havaalanı gerekli",
              pattern: ICAO,
              validate: (to, values) => to !== values.from || "Kalkış ve varış farklı olmalı",
            }}
            render={({ field }) => (
              <AirportCombobox
                label="Varış"
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                disabled={isLoading}
              />
            )}
          />
        </div>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Aranıyor…" : "Ara"}
        </Button>
      </form>

      {Object.keys(errors).length > 0 && (
        <div className="text-red-500 text-sm space-y-1 bg-red-50 p-3 rounded">
          {errors.from && <p>{errors.from.message}</p>}
          {errors.to && <p>{errors.to.message}</p>}
        </div>
      )}
    </div>
  );
}
