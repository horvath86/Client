import { useMemo, useState } from "react";
import { useController, type FieldValues, type UseControllerProps } from "react-hook-form";
import type { LocationIQSuggestion } from "../../../lib/types";
import { Box, debounce, List, ListItemButton, TextField, Typography } from "@mui/material";
import axios from "axios";

type Props<T extends FieldValues> = {
  label: string;
} & UseControllerProps<T>;

export default function LocationInput<T extends FieldValues>(props: Props<T>) {
  const { field, fieldState } = useController({ ...props });
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationIQSuggestion[]>([]);

  const inputValue =
    field.value && typeof field.value === "object"
      ? (field.value as { venue?: string }).venue || ""
      : field.value || "";

  const locationUrl =
    "https://api.locationiq.com/v1/autocomplete?key=pk.6415613db722766e58c9bdc3d81c9fc5&limit=5&dedupe=1&";

  const fetchSuggestions = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query || query.trim().length < 3) {
          setSuggestions([]);
          return;
        }
        setLoading(true);

        try {
          const res = await axios.get<LocationIQSuggestion[]>(`${locationUrl}q=${encodeURIComponent(query.trim())}`);
          setSuggestions(res.data);
        } catch (error) {
          console.log(error);
        } finally {
          setLoading(false);
        }
      }, 500),
    [locationUrl],
  );

  const handleChange = async (value: string) => {
    field.onChange(value);
    await fetchSuggestions(value);
  };

  const handleSelect = (location: LocationIQSuggestion) => {
    fetchSuggestions.clear();

    const city =
      location.address?.city ||
      location.address?.town ||
      location.address?.village ||
      location.address?.county ||
      location.display_place;
    const venue = location.display_name;
    const latitude = parseFloat(location.lat);
    const longitude = parseFloat(location.lon);

    field.onChange({ city, venue, latitude, longitude });
    setSuggestions([]);
  };

  return (
    <Box>
      <TextField
        {...props}
        value={inputValue}
        onChange={(e) => handleChange(e.target.value)}
        fullWidth
        variant="outlined"
        error={!!fieldState.error}
        helperText={fieldState.error?.message}
      />
      {loading && <Typography>Loading...</Typography>}
      {suggestions.length > 0 && (
        <List sx={{ border: 1 }}>
          {suggestions.map((suggestion) => (
            <ListItemButton divider key={suggestion.place_id} onClick={() => handleSelect(suggestion)}>
              {suggestion.display_name}
            </ListItemButton>
          ))}
        </List>
      )}
    </Box>
  );
}
