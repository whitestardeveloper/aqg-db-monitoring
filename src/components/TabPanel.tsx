import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import React from 'react';

export function a11yProps(index: any) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface TabHeaderItemProps {
  index: number,
  label: string
}

export function TabHeaderItem({ index, label }: TabHeaderItemProps) {
  return (
    <Tab label={label} {...a11yProps(index)} />
  )
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: any;
  value: any;
}

export function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={1}>
          {children}
        </Box>
      )}
    </div>
  );
}