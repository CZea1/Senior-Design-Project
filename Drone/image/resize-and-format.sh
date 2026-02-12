#!/bin/bash
set -e

root_part_size="${ROOT_PART_SIZE:-8G}"
data_part_label="${DATA_PART_LABEL:-DATA}"

# parsed version of the input size (ie 8G) to bytes
root_part_size_bytes=$(numfmt --from=iec "$root_part_size")
# device where the root partition is, the SD card
root_dev=$(findmnt / -o SOURCE -n)
# the full path to that root device, some scripts use that instead (/dev/<device>)
dev_path="/dev/$(lsblk -no pkname "$root_dev")"
# and the number of the root partition, /dev/<device><num>
part_num=$(echo "$root_dev" | grep -o '[0-9]*$')

echo "Resizing root partition on $dev_path to $root_part_size..."
# find where the partition starts in sectors
p2_start=$(parted -m "$dev_path" unit s print | grep "^$part_num:" | cut -d: -f2 | tr -d 's')
# and add on the number of sectors to get to the target sectors
sector_size=$(blockdev --getss "$dev_path")
size_sectors=$((root_part_size_bytes / sector_size)) # bytes -> sectors, this uses those instead
new_end=$((p2_start + size_sectors))
parted ---pretend-input-tty "$dev_path" <<EOF
resizepart
$part_num
${new_end}s
Yes
quit
EOF
resize2fs "$root_dev"

echo "Creating new partition in remaining space..."
# Assumes that there's nothing after the root partition, which is true in these images
new_part_num=$((part_num + 1))

# mkpart primary fat32 <start> <end>
# From new_end sectors to the end of the disk (100%)
parted -s "$dev_path" mkpart primary fat32 "${new_end}s" 100%

# Tell the system that the partitions have changed
partprobe "$dev_path"

# Format the new partition
new_part_dev="${dev_path}p${new_part_num}"
echo "Formatting $new_part_dev as FAT32 with label $data_part_label..."
mkfs.vfat -F 32 -n "$data_part_label" "$new_part_dev"

# Prevent this from running again
touch /var/lib/resize-and-format.done

echo "Done."
reboot